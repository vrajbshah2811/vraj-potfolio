"use client";
import { useEffect, useRef } from "react";
import { useSound } from "./SoundProvider";
export function CustomCursor(){
 const dot=useRef<HTMLDivElement>(null),ring=useRef<HTMLDivElement>(null),{play}=useSound();
 useEffect(()=>{
	const reducedMotion=matchMedia("(prefers-reduced-motion: reduce)").matches;
	const finePointer=matchMedia("(pointer: fine)").matches&&!matchMedia("(pointer: coarse)").matches;
	let x=-100,y=-100,rx=x,ry=y,raf=0;
	const onMove=(event:PointerEvent)=>{
	 x=event.clientX;y=event.clientY;
	 const target=document.elementFromPoint(x,y)?.closest("a,button,[data-cursor],.project-card,.game-card,.play-card,.experiment-card,.topic-tile,.rainbow-arc path");
	const state=target?.closest(".rainbow-arc")?"rainbow":target?.closest("button")?"button":target?.closest("a")?"link":target?.closest(".project-card,.game-card,.play-card,.experiment-card,.topic-tile")?"card":"";
	 if(ring.current)ring.current.dataset.cursorState=state;
	 if(finePointer&&!raf)raf=requestAnimationFrame(loop);
	};
	const onClick=(event:MouseEvent)=>{
	 const target=event.target;
	 if(!(target instanceof Element&&target.closest("[data-sound-exempt]")))play("pop");
	 if(reducedMotion||!finePointer)return;
	 const colors=["#c987ff","#ffd04a","#6266ff","#00e879"];
	 const ripple=document.createElement("span");
	 ripple.className="cursor-ripple";
	 ripple.style.left=`${event.clientX}px`;
	 ripple.style.top=`${event.clientY}px`;
	 document.body.appendChild(ripple);
	 window.setTimeout(()=>ripple.remove(),420);
	 const directions=[[0,-18],[16,-8],[16,9],[0,18],[-16,9],[-16,-8]];
	 directions.forEach(([dx,dy],index)=>{
		const particle=document.createElement("span");
		particle.className=`cursor-spark ${index%3===0?"cursor-spark-star":""}`;
		particle.style.left=`${event.clientX}px`;
		particle.style.top=`${event.clientY}px`;
		particle.style.setProperty("--spark-x",`${dx}px`);
		particle.style.setProperty("--spark-y",`${dy}px`);
		particle.style.setProperty("--spark-color",colors[index%colors.length]);
		document.body.appendChild(particle);
		window.setTimeout(()=>particle.remove(),460);
	 });
	};
	const loop=()=>{
	 raf=0;
	 rx+=(x-rx)*.18;ry+=(y-ry)*.18;
	 if(dot.current)dot.current.style.transform=`translate3d(${x}px,${y}px,0) translate(-50%,-50%)`;
	 if(ring.current)ring.current.style.transform=`translate3d(${rx}px,${ry}px,0) translate(-50%,-50%)`;
	 if(Math.abs(x-rx)>.12||Math.abs(y-ry)>.12)raf=requestAnimationFrame(loop);
	};
	if(finePointer&&!reducedMotion){
	 document.documentElement.classList.add("custom-cursor-active");
	 addEventListener("pointermove",onMove,{passive:true});
	}
	addEventListener("click",onClick,{passive:true});
	return()=>{
	 if(finePointer&&!reducedMotion){
		document.documentElement.classList.remove("custom-cursor-active");
		removeEventListener("pointermove",onMove);
		cancelAnimationFrame(raf);
	 }
	 removeEventListener("click",onClick);
	};
 },[play]);
 return <><div className="cursor-dot" ref={dot}/><div className="cursor-ring" ref={ring}/></>;
}
