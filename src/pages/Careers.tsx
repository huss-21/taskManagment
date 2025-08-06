
import PageTransition from "@/components/animations/PageTransition";
import FadeIn from "@/components/animations/FadeIn";
import JobsList from "@/components/careers/JobsList";
import Layout from "@/components/layout/Layout";

const Careers = () => {
  return (
    <Layout>
      <PageTransition>
        <div className="container mx-auto py-12 px-4">
          <FadeIn>
            <div className="text-center mb-12">
              <h1 className="text-4xl font-bold text-gray-800 mb-4">Join Our Team</h1>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                Explore career opportunities at Tech Link and be part of a team that's shaping the future of technology.
              </p>
            </div>
          </FadeIn>

          <FadeIn delay={0.2}>
            <JobsList />
          </FadeIn>
        </div>
      </PageTransition>
    </Layout>
  );
};

export default Careers;
