"use client";
import { motion, useReducedMotion } from "framer-motion";
import { useSound } from "./SoundProvider";
export function BouncyText({text}:{text:string}) {
 const reduced=useReducedMotion(),{play}=useSound();
 return <span className="bouncy-word" aria-label={text}>{Array.from(text).map((ch,i)=><motion.span aria-hidden="true" key={i} className="bouncy-letter" whileHover={reduced?{}:{y:-13,scaleY:1.16,scaleX:.94,transition:{type:"spring",stiffness:480,damping:12}}} whileTap={reduced?{}:{y:3,scaleY:.86,scaleX:1.1}} onHoverStart={()=>play("pop")}>{ch===" "?"\u00a0":ch}</motion.span>)}</span>;
}
