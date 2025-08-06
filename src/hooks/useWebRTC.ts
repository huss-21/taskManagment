import { useState, useRef, useCallback, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Tables } from '@/integrations/supabase/types';

export type CallType = 'voice' | 'video';
export type CallStatus = 'calling' | 'answered' | 'rejected' | 'ended' | 'missed' | 'incoming';

export interface Call {
  id: string;
  conversationId: string;
  callerId: string;
  callerName: string;
  type: CallType;
  status: CallStatus;
  startedAt?: string;
  endedAt?: string;
}

export interface WebRTCState {
  localStream: MediaStream | null;
  remoteStream: MediaStream | null;
  currentCall: Call | null;
  isMuted: boolean;
  isVideoOff: boolean;
  isConnecting: boolean;
}

const ICE_SERVERS = [
  { urls: 'stun:stun.l.google.com:19302' },
  { urls: 'stun:stun1.l.google.com:19302' }
];

export const useWebRTC = () => {
  const { toast } = useToast();
  const [state, setState] = useState<WebRTCState>({
    localStream: null,
    remoteStream: null,
    currentCall: null,
    isMuted: false,
    isVideoOff: false,
    isConnecting: false
  });

  const peerConnection = useRef<RTCPeerConnection | null>(null);
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const currentUserId = useRef<string | null>(null);

  // Get current user
  useEffect(() => {
    const getCurrentUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      currentUserId.current = user?.id || null;
    };
    getCurrentUser();
  }, []);

  // Initialize peer connection
  const initializePeerConnection = useCallback(() => {
    if (peerConnection.current) return peerConnection.current;

    const pc = new RTCPeerConnection({ iceServers: ICE_SERVERS });

    pc.onicecandidate = async (event) => {
      if (event.candidate && state.currentCall) {
        // Send ICE candidate through Supabase realtime
        await supabase.channel(`call-${state.currentCall.id}`)
          .send({
            type: 'broadcast',
            event: 'ice-candidate',
            payload: { candidate: event.candidate }
          });
      }
    };

    pc.ontrack = (event) => {
      console.log('Received remote stream');
      setState(prev => ({ ...prev, remoteStream: event.streams[0] }));
      if (remoteVideoRef.current) {
        remoteVideoRef.current.srcObject = event.streams[0];
      }
    };

    pc.onconnectionstatechange = () => {
      console.log('Connection state:', pc.connectionState);
      if (pc.connectionState === 'connected') {
        setState(prev => ({ ...prev, isConnecting: false }));
        toast({
          title: "Call Connected",
          description: "You are now connected!",
        });
      } else if (pc.connectionState === 'disconnected' || pc.connectionState === 'failed') {
        endCall();
      }
    };

    peerConnection.current = pc;
    return pc;
  }, [state.currentCall]);

  // Get user media
  const getUserMedia = useCallback(async (video: boolean = false) => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: video
      });

      setState(prev => ({ ...prev, localStream: stream }));
      
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }

      return stream;
    } catch (error) {
      console.error('Error accessing media devices:', error);
      toast({
        title: "Media Access Error",
        description: "Unable to access microphone/camera",
        variant: "destructive",
      });
      throw error;
    }
  }, [toast]);

  // Start call
  const startCall = useCallback(async (conversationId: string, type: CallType, receiverName: string, callerName?: string) => {
    try {
      setState(prev => ({ ...prev, isConnecting: true }));
      
      const stream = await getUserMedia(type === 'video');
      const pc = initializePeerConnection();

      // Add local stream tracks to peer connection
      stream.getTracks().forEach(track => {
        pc.addTrack(track, stream);
      });

      // Create call record
      const callData = {
        conversation_id: conversationId,
        caller_id: currentUserId.current!,
        type: type,
        status: 'calling' as const
      };

      const { data: call, error } = await supabase
        .from('calls')
        .insert(callData)
        .select()
        .single();

      if (error) throw error;

      const newCall: Call = {
        id: call!.id,
        conversationId,
        callerId: currentUserId.current!,
        callerName: callerName || 'You',
        type,
        status: 'calling'
      };

      setState(prev => ({ 
        ...prev, 
        currentCall: newCall,
        isVideoOff: type === 'voice'
      }));

      // Subscribe to call channel
      const channel = supabase.channel(`call-${call!.id}`);
      
      channel
        .on('broadcast', { event: 'call-answer' }, async (payload) => {
          console.log('Call answered');
          await handleCallAnswer(payload.answer);
        })
        .on('broadcast', { event: 'call-reject' }, () => {
          toast({
            title: "Call Rejected",
            description: `${receiverName} declined the call`,
          });
          endCall();
        })
        .on('broadcast', { event: 'ice-candidate' }, async (payload) => {
          if (payload.candidate && pc.remoteDescription) {
            await pc.addIceCandidate(payload.candidate);
          }
        })
        .subscribe();

      // Create offer
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);

      // Send call invitation through Supabase realtime
      await supabase.channel(`conversation-${conversationId}`)
        .send({
          type: 'broadcast',
          event: 'incoming-call',
          payload: {
            callId: call!.id,
            caller: currentUserId.current,
            callerName: callerName || 'Unknown User',
            type,
            offer: offer
          }
        });

      toast({
        title: "Calling...",
        description: `Calling ${receiverName}`,
      });

    } catch (error) {
      console.error('Error starting call:', error);
      setState(prev => ({ ...prev, isConnecting: false }));
      toast({
        title: "Call Failed",
        description: "Unable to start the call",
        variant: "destructive",
      });
    }
  }, [getUserMedia, initializePeerConnection, toast]);

  // Answer call
  const answerCall = useCallback(async (call: Call, offer: RTCSessionDescriptionInit) => {
    try {
      setState(prev => ({ ...prev, isConnecting: true }));
      
      const stream = await getUserMedia(call.type === 'video');
      const pc = initializePeerConnection();

      // Add local stream tracks
      stream.getTracks().forEach(track => {
        pc.addTrack(track, stream);
      });

      // Set remote description and create answer
      await pc.setRemoteDescription(offer);
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);

      // Update call status
      setState(prev => ({ 
        ...prev, 
        currentCall: { ...call, status: 'answered' },
        isVideoOff: call.type === 'voice'
      }));

      // Send answer
      await supabase.channel(`call-${call.id}`)
        .send({
          type: 'broadcast',
          event: 'call-answer',
          payload: { answer }
        });

      // Update database
      await supabase
        .from('calls')
        .update({ status: 'answered', started_at: new Date().toISOString() })
        .eq('id', call.id);

    } catch (error) {
      console.error('Error answering call:', error);
      rejectCall(call);
    }
  }, [getUserMedia, initializePeerConnection]);

  // Handle call answer
  const handleCallAnswer = useCallback(async (answer: RTCSessionDescriptionInit) => {
    try {
      if (peerConnection.current) {
        await peerConnection.current.setRemoteDescription(answer);
        setState(prev => ({ 
          ...prev, 
          currentCall: prev.currentCall ? { ...prev.currentCall, status: 'answered' } : null,
          isConnecting: false
        }));

        // Update database
        if (state.currentCall) {
          await supabase
            .from('calls')
            .update({ status: 'answered', started_at: new Date().toISOString() })
            .eq('id', state.currentCall.id);
        }
      }
    } catch (error) {
      console.error('Error handling call answer:', error);
      endCall();
    }
  }, [state.currentCall]);

  // Reject call
  const rejectCall = useCallback(async (call: Call) => {
    await supabase.channel(`call-${call.id}`)
      .send({
        type: 'broadcast',
        event: 'call-reject',
        payload: {}
      });

    await supabase
      .from('calls')
      .update({ status: 'ended', ended_at: new Date().toISOString() })
      .eq('id', call.id);

    setState(prev => ({ ...prev, currentCall: null }));
  }, []);

  // End call
  const endCall = useCallback(async () => {
    // Stop local stream
    if (state.localStream) {
      state.localStream.getTracks().forEach(track => track.stop());
    }

    // Close peer connection
    if (peerConnection.current) {
      peerConnection.current.close();
      peerConnection.current = null;
    }

    // Update call status
    if (state.currentCall) {
      await supabase
        .from('calls')
        .update({ status: 'ended', ended_at: new Date().toISOString() })
        .eq('id', state.currentCall.id);

      // Notify other party
      await supabase.channel(`call-${state.currentCall.id}`)
        .send({
          type: 'broadcast',
          event: 'call-end',
          payload: {}
        });
    }

    setState({
      localStream: null,
      remoteStream: null,
      currentCall: null,
      isMuted: false,
      isVideoOff: false,
      isConnecting: false
    });

    toast({
      title: "Call Ended",
      description: "The call has been ended",
    });
  }, [state.localStream, state.currentCall, toast]);

  // Toggle mute
  const toggleMute = useCallback(() => {
    if (state.localStream) {
      const audioTrack = state.localStream.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = state.isMuted;
        setState(prev => ({ ...prev, isMuted: !prev.isMuted }));
      }
    }
  }, [state.localStream, state.isMuted]);

  // Toggle video
  const toggleVideo = useCallback(() => {
    if (state.localStream) {
      const videoTrack = state.localStream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = state.isVideoOff;
        setState(prev => ({ ...prev, isVideoOff: !prev.isVideoOff }));
      }
    }
  }, [state.localStream, state.isVideoOff]);

  return {
    ...state,
    localVideoRef,
    remoteVideoRef,
    startCall,
    answerCall,
    rejectCall,
    endCall,
    toggleMute,
    toggleVideo
  };
};