import Footer from "@/components/Footer";
import CTA from "@/components/home/CTA";
import Demo from "@/components/home/Demo";
import Features from "@/components/home/Features";
import Hero from "@/components/home/Hero";

const Home = () => {
  return (
    <div className="relative min-h-screen w-full overflow-x-clip bg-background">
      <div className="relative z-10 flex flex-col">
        <Hero />
        <Features />
        <CTA />
        <Demo />
        <Footer />
      </div>
    </div>
  );
};

export default Home;
