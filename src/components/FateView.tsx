import { motion } from 'motion/react';
import { Wand2, Moon, Edit3, Sun, Heart, Library, Shapes, Zap } from 'lucide-react';

interface FateViewProps {
  onNavigate?: (screen: string) => void;
}

export default function FateView({ onNavigate }: FateViewProps) {
  return (
    <div className="max-w-7xl mx-auto px-6 pt-12">
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center mb-24">
        <div className="lg:col-span-7 z-10">
          <p className="text-secondary font-label font-bold uppercase tracking-[0.2em] mb-4 text-sm">Divine Guidance</p>
          <h1 className="font-headline text-5xl md:text-7xl font-bold tracking-tight text-on-surface leading-tight mb-8">
            The Oracle's <br/><span className="text-primary italic">Daily Card</span>
          </h1>
          <p className="text-on-surface/70 text-lg max-w-md mb-10 leading-relaxed">
            Whispers of the cosmos await your attention. Draw the veil and witness the path laid before you this lunar cycle.
          </p>
          <button
            onClick={() => onNavigate?.('daily')}
            className="group relative inline-flex items-center justify-center px-10 py-4 bg-primary-container text-on-primary-container font-bold rounded shadow-lg overflow-hidden transition-all duration-300 hover:bg-primary hover:text-on-primary"
          >
            <span className="relative z-10 flex items-center gap-2">
              Reveal Your Fate
              <Wand2 className="w-5 h-5 transition-transform group-hover:translate-x-1" />
            </span>
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
          </button>
        </div>

        <div className="lg:col-span-5 relative flex justify-center">
          <div className="relative w-72 h-[420px] bg-surface-container rounded-xl border border-secondary/20 shadow-2xl flex flex-col items-center justify-center p-4 overflow-hidden group">
            <div className="absolute inset-0 opacity-20 pointer-events-none">
              <img 
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuBI0GLZXa37rD6DqZPSOOC0dt8YxCjiVf1meN712A1Ludz4A2DPEaaUNkaJT8GVUFtXFNpChkRG0hG1BtRO3pyUP1Cs8QfcytRIohr7OO5k9smIqhswLQU8yhSg9EjYajf1pnKuE29QyPTZ8Qy3SkkgWIqtO-d0j3bheh9L0qPyZ_UbH8TcZqTmJdfREANdOyQ8kWXHVqIJGlQKfT8owWo0xS-6dv4B1WpyAEvGV9miN1-mwgrfFQB92caDLf-9GRwgqbyiKWYO7k0Y" 
                alt="Tarot Back"
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="z-10 border-2 border-secondary/40 w-full h-full rounded-lg flex flex-col items-center justify-center gap-4">
              <div className="w-16 h-16 rounded-full border border-secondary bg-surface-container-highest flex items-center justify-center">
                <Zap className="w-8 h-8 text-secondary fill-secondary" />
              </div>
              <div className="h-[1px] w-24 bg-gradient-to-r from-transparent via-secondary/50 to-transparent" />
              <span className="text-secondary font-label tracking-widest uppercase text-xs">The Unseen Path</span>
            </div>
          </div>
          <div className="absolute -bottom-6 -right-6 w-32 h-32 rounded-full bg-secondary/10 blur-3xl" />
        </div>
      </section>

      <section className="mb-24">
        <h2 className="font-headline text-3xl font-bold mb-12 flex items-center gap-4">
          Sacred Spreads
          <div className="flex-grow h-[1px] bg-outline-variant/20" />
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-4 grid-rows-2 gap-6 h-auto md:h-[500px]">
          <div className="md:col-span-2 md:row-span-2 relative group overflow-hidden rounded-xl bg-surface-container-low p-8 flex flex-col justify-end">
            <div className="absolute inset-0 opacity-40 transition-transform duration-700 group-hover:scale-110">
              <img 
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuAIAsPa-wn_9ySDnZuvBf2Y3Zr9TqSu6ypJuee0JpmkJpA_mC8Q76EIWIPqaFFoRW29B5Z_UQ908AofbNpIjQA27AOXVqQzxVW7KSl-JOI3IeGlevgbyq-83lY0w638cV_OFM3gLION8DAkaM6fWmshpHTILvjtPxXr8_ayAaMVHgiv1Og7lb7lrg9R1a4fu8AQ4FzX3mRp1x3I-25eOFy-IClpDkeEcvaAYuJtE2tZnoA3KSiD3xt0-8etZpOu2MVsNP0Q90s07wD_" 
                alt="Nebula"
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="relative z-10">
              <span className="inline-block px-3 py-1 rounded-full bg-secondary/20 text-secondary font-label text-[10px] tracking-widest uppercase mb-4">Celestial Cycle</span>
              <h3 className="font-headline text-4xl font-bold text-on-surface mb-4">The Moon's Influence</h3>
              <p className="text-on-surface/70 text-sm leading-relaxed mb-6 max-w-sm">Waning crescent in Scorpio. A time for introspection and shedding old skins. Listen to your intuition.</p>
              <button className="text-primary font-bold text-sm flex items-center gap-2 group/btn">
                View Lunar Map
                <Wand2 className="w-4 h-4 transition-transform group-hover/btn:translate-x-1" />
              </button>
            </div>
          </div>

          <div className="md:col-span-2 relative group overflow-hidden rounded-xl bg-surface-container p-8 flex items-center justify-between">
            <div className="relative z-10 max-w-[60%]">
              <h3 className="font-headline text-2xl font-bold text-on-surface mb-2">Fate's Journal</h3>
              <p className="text-on-surface/60 text-xs">Document your spiritual evolution and recurring visions.</p>
              <button className="mt-4 p-2 rounded-full border border-secondary/20 text-secondary hover:bg-secondary/10 transition-colors">
                <Edit3 className="w-5 h-5" />
              </button>
            </div>
            <div className="w-32 h-32 opacity-20 transform rotate-12 transition-transform group-hover:rotate-0">
              <Library className="w-24 h-24 text-primary" />
            </div>
          </div>

          <div className="md:col-span-1 relative group overflow-hidden rounded-xl bg-secondary/10 border border-secondary/10 p-6 flex flex-col justify-center items-center text-center">
            <Sun className="w-10 h-10 text-secondary mb-4" />
            <h4 className="font-label font-bold text-secondary text-xs tracking-widest uppercase">Quick Draw</h4>
            <p className="text-[10px] text-secondary/60 mt-1">One card for instant clarity</p>
            <span className="text-[8px] text-secondary/40 mt-2 uppercase tracking-widest">Coming Soon</span>
          </div>

          <div className="md:col-span-1 relative group overflow-hidden rounded-xl bg-surface-container p-6 flex flex-col justify-center items-center text-center">
            <Heart className="w-10 h-10 text-primary mb-4" />
            <h4 className="font-label font-bold text-primary text-xs tracking-widest uppercase">The Union</h4>
            <p className="text-[10px] text-on-surface/50 mt-1">Explore your connections</p>
            <span className="text-[8px] text-primary/40 mt-2 uppercase tracking-widest">Coming Soon</span>
          </div>
        </div>
      </section>

      <section className="bg-surface-container-low rounded-2xl p-12 mb-24 flex flex-col md:flex-row items-center gap-12">
        <div className="md:w-1/2">
          <img 
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuAWu2Ifvq9s3B-8UeTccNUBhhvo7MWP7fXWAsJiHOTJAOQ_m9ub5cHoEccPMdtIppONn3rlkLqNj1ck92ynQ2VLTN3aqLnUzuNfOqsj7D2Xf6R3ADIFFW0ZEaTkymevX_XYYHjrEEm6iP9NELHucie6t-IAQdZdUi4Jk-84FfXE1xJdwF8DdWiBS8CtKp9Jv_JmrVBtjd9SbKh5i0ISpm6nlWi4YMfmULD9MeRPPOphf5P81yYT3Vlzhsa7K7SbR-t4P2WxI2vAe-9f" 
            alt="Archive" 
            className="rounded-lg shadow-2xl grayscale hover:grayscale-0 transition-all duration-700"
            referrerPolicy="no-referrer"
          />
        </div>
        <div className="md:w-1/2">
          <h3 className="font-headline text-4xl font-bold mb-6">Explore the Archives</h3>
          <p className="text-on-surface/70 leading-relaxed mb-8">
            Delve into our curated collection of ancient interpretations, planetary movements, and the historical lineage of every arcana card.
          </p>
          <div className="space-y-4">
            <div className="flex items-center gap-4 group cursor-pointer p-4 rounded-lg bg-surface-container hover:bg-surface-container-high transition-colors">
              <div className="w-10 h-10 rounded bg-secondary/10 flex items-center justify-center text-secondary">
                <Library className="w-5 h-5" />
              </div>
              <div>
                <p className="font-bold text-sm">Major Arcana Library</p>
                <p className="text-[10px] text-on-surface/40 uppercase tracking-wider">22 Entities</p>
              </div>
            </div>
            <div className="flex items-center gap-4 group cursor-pointer p-4 rounded-lg bg-surface-container hover:bg-surface-container-high transition-colors">
              <div className="w-10 h-10 rounded bg-primary/10 flex items-center justify-center text-primary">
                <Shapes className="w-5 h-5" />
              </div>
              <div>
                <p className="font-bold text-sm">Sacred Geometry</p>
                <p className="text-[10px] text-on-surface/40 uppercase tracking-wider">Pattern Origins</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <button className="fixed right-6 bottom-24 w-14 h-14 bg-secondary text-on-secondary-container rounded-full shadow-[0_4px_20px_rgba(233,195,73,0.3)] flex items-center justify-center z-40 hover:scale-105 active:scale-90 transition-all">
        <Zap className="w-8 h-8 fill-on-secondary-container" />
      </button>
    </div>
  );
}
