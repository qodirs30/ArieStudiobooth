import Head from "next/head";
import Link from "next/link";
import { Camera } from "lucide-react";
import { motion } from "framer-motion";

export default function Home() {
  return (
    <>
      <Head>
        <title>ArieSTudiobooth | Digital Photobooth</title>
        <meta name="description" content="A playful and modern digital photobooth experience." />
      </Head>
      <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100 flex flex-col items-center justify-center p-6 text-slate-800">
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-2xl"
        >
          <div className="flex justify-center mb-6">
            <div className="bg-white p-4 rounded-full shadow-xl">
              <Camera size={48} className="text-purple-600" />
            </div>
          </div>
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-4 text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-500">
            ArieSTudiobooth
          </h1>
          <p className="text-lg md:text-2xl text-slate-600 mb-10 font-medium">
            Capture your best moments, customize with fun stickers and frames, and share the joy!
          </p>
          
          <Link href="/booth" className="inline-block">
            <motion.button 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="bg-purple-600 hover:bg-purple-700 text-white text-xl font-bold py-4 px-10 rounded-full shadow-lg transition-colors"
            >
              Start Photobooth
            </motion.button>
          </Link>
        </motion.div>
      </div>
    </>
  );
}
