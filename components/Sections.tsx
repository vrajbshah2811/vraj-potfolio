"use client";
import { motion } from "framer-motion";
export function Reveal({children,className=""}:{children:React.ReactNode;className?:string}){return <motion.div className={className} initial={{opacity:0,y:24}} whileInView={{opacity:1,y:0}} viewport={{once:true,amount:.12}} transition={{duration:.55,ease:[.22,.8,.25,1]}}>{children}</motion.div>}
