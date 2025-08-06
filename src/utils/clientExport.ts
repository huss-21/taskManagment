
import * as XLSX from 'xlsx';

interface Client {
  id: string;
  name: string;
  email: string;
  company: string;
  notes: string | null;
  phone: string | null;
  address: string | null;
  website: string | null;
  industry: string | null;
  contact_person: string | null;
  project_description: string | null;
  budget_range: string | null;
  source: string | null;
  status: string;
  created_at: string;
  updated_at: string | null;
}

export const exportClientsToExcel = (clients: Client[]) => {
  // Prepare data for Excel export
  const exportData = clients.map(client => ({
    'Client Name': client.name,
    'Email': client.email,
    'Company': client.company || 'N/A',
    'Phone': client.phone || 'N/A',
    'Contact Person': client.contact_person || 'N/A',
    'Industry': client.industry || 'N/A',
    'Website': client.website || 'N/A',
    'Address': client.address || 'N/A',
    'Budget Range': client.budget_range || 'N/A',
    'Source': client.source || 'N/A',
    'Status': client.status,
    'Project Description': client.project_description || 'N/A',
    'Notes': client.notes || 'N/A',
    'Created Date': new Date(client.created_at).toLocaleDateString(),
    'Last Updated': client.updated_at ? new Date(client.updated_at).toLocaleDateString() : 'N/A'
  }));

  // Create workbook and worksheet
  const workbook = XLSX.utils.book_new();
  const worksheet = XLSX.utils.json_to_sheet(exportData);

  // Set column widths for better readability
  const columnWidths = [
    { wch: 20 }, // Client Name
    { wch: 25 }, // Email
    { wch: 20 }, // Company
    { wch: 15 }, // Phone
    { wch: 20 }, // Contact Person
    { wch: 15 }, // Industry
    { wch: 25 }, // Website
    { wch: 30 }, // Address
    { wch: 15 }, // Budget Range
    { wch: 15 }, // Source
    { wch: 10 }, // Status
    { wch: 40 }, // Project Description
    { wch: 30 }, // Notes
    { wch: 12 }, // Created Date
    { wch: 12 }  // Last Updated
  ];
  
  worksheet['!cols'] = columnWidths;

  // Add worksheet to workbook
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Clients');

  // Generate filename with current date
  const currentDate = new Date().toISOString().split('T')[0];
  const filename = `clients_export_${currentDate}.xlsx`;

  // Write and download the file
  XLSX.writeFile(workbook, filename);
};
