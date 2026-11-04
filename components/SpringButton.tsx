"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { useSound } from "./SoundProvider";
export function SpringLink({href,children,secondary=false}:{href:string;children:React.ReactNode;secondary?:boolean}){const {play}=useSound();return <motion.div whileTap={{scaleX:1.04,scaleY:.94}} whileHover={{y:-2}}><Link className={secondary?"button button-secondary":"button"} href={href} onClick={()=>play("click")}>{children}</Link></motion.div>}
export function SpringButton({children,onClick}:{children:React.ReactNode;onClick?:()=>void}){const {play}=useSound();return <motion.button className="button" whileTap={{scaleX:1.04,scaleY:.93}} whileHover={{y:-2}} onClick={()=>{play("click");onClick?.();}}>{children}</motion.button>}
