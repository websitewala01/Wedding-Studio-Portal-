// Adapted from Hyperiux Vault — https://vault.hyperiux.com
"use client";

import gsap from "gsap";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Menu, X, Instagram, Facebook, Linkedin, Twitter } from "lucide-react";

const edges = {
  left: ["inset(0 100% 0 0)", "inset(0 0 0 100%)"],
  right: ["inset(0 0 0 100%)", "inset(0 100% 0 0)"],
  top: ["inset(0 0 100% 0)", "inset(100% 0 0 0)"],
  bottom: ["inset(100% 0 0 0)", "inset(0 0 100% 0)"],
};
const icons = { instagram: Instagram, facebook: Facebook, linkedin: Linkedin, twitter: Twitter };
export interface FullscreenNavLink { label: string; href: string; }
export interface FullscreenNavProps {
  brand?: string; brandHref?: string; clipOrigin?: keyof typeof edges; overlayBg?: string;
  headerOpenColor?: string; linkColor?: string; linkHoverColor?: string; ease?: string;
  openDuration?: number; closeDuration?: number; onOpen?: () => void; onClose?: () => void;
}
export interface CustomNavbarProps {
  agencyName?: string; tagline?: string; location?: string; links?: FullscreenNavLink[];
  images?: string[]; socials?: { type: keyof typeof icons; href: string }[];
  linkDuration?: number; linkStagger?: number; linkCharStagger?: number; linkOffsetY?: number;
  imageStartScale?: number; imageDuration?: number; imageStagger?: number;
  socialOffsetY?: number; socialDuration?: number; socialStagger?: number;
}
export interface ImmersiveFullscreenNavProps extends FullscreenNavProps, Omit<CustomNavbarProps,"links"|"images"|"tagline"|"socials"|"agencyName"|"location"> {
  navConfig?: FullscreenNavProps;
  navContent?: CustomNavbarProps;
  /** Use the host's modal so its keyboard handling and existing triggers stay connected. */
  hostDialog?: HTMLDialogElement;
  secondary?: ReactNode;
  onNavigate?: (link: FullscreenNavLink) => void;
}

export default function ImmersiveFullscreenNav({navConfig, navContent, hostDialog, secondary, onNavigate, ...overrides}: ImmersiveFullscreenNavProps) {
  const config = { ...navConfig, ...overrides };
  const content = { ...navContent, ...overrides };
  const dialogRef = useRef<HTMLDialogElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const animation = useRef<gsap.core.Timeline | null>(null);
  const [open, setOpen] = useState(false);
  const [reduced, setReduced] = useState(false);
  const dialog = () => hostDialog ?? dialogRef.current;
  const edge = edges[config.clipOrigin ?? "bottom"];

  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useLayoutEffect(() => {
    const modal = dialog();
    if (!modal) return;
    const sync = () => setOpen(modal.open);
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(modal, {attributes:true, attributeFilter:["open"]});
    return () => observer.disconnect();
  }, [hostDialog]);

  useLayoutEffect(() => {
    const modal = dialog();
    if (!open || !modal || !panel.current) return;
    const scope = gsap.context(() => {
      const timeline = gsap.timeline();
      animation.current = timeline;
      const duration = config.openDuration ?? 1.2;
      const start = duration * .42;
      timeline.fromTo(modal, reduced ? {opacity:0} : {clipPath:edge[0]}, reduced
        ? {opacity:1,duration:.16} : {clipPath:"inset(0% 0% 0% 0%)",duration,ease:config.ease ?? "power4.inOut"});
      if (!reduced) {
        const reveal = (selector:string, from:gsap.TweenVars, seconds:number, stagger:number) => {
          const nodes = panel.current!.querySelectorAll(selector);
          if (nodes.length) timeline.from(nodes,{...from,opacity:0,duration:seconds,stagger,ease:"power3.out"}, start);
        };
        reveal(".ifn-link,.ifn-brandline",{y:content.linkOffsetY ?? 30},content.linkDuration ?? .8,content.linkStagger ?? .07);
        reveal(".ifn-photo",{scale:content.imageStartScale ?? .8},content.imageDuration ?? .9,content.imageStagger ?? .02);
        reveal(".ifn-social",{y:content.socialOffsetY ?? 14},content.socialDuration ?? .5,content.socialStagger ?? .06);
      }
      timeline.call(() => config.onOpen?.());
    }, modal);
    return () => { animation.current?.kill(); scope.revert(); gsap.set(modal,{clearProps:"clipPath,opacity"}); };
  }, [open,reduced,hostDialog,edge,config.openDuration,config.ease]);

  useEffect(() => {
    const modal = dialog();
    if (!modal) return;
    const close = (event:Event) => {
      event.preventDefault();
      if (!modal.open) return;
      animation.current?.kill();
      animation.current = gsap.timeline({onComplete:() => {
        modal.close();
        config.onClose?.();
        if (!hostDialog) trigger.current?.focus();
      }}).to(modal,reduced ? {opacity:0,duration:.16} : {clipPath:edge[1],duration:config.closeDuration ?? 1.2,ease:config.ease ?? "power4.inOut"});
    };
    const type = hostDialog ? "immersive-close" : "cancel";
    modal.addEventListener(type,close);
    return () => modal.removeEventListener(type,close);
  }, [hostDialog,reduced,edge,config.closeDuration,config.ease,config.onClose]);

  const style = {"--ifn-ink":config.linkColor ?? "currentColor","--ifn-hover":config.linkHoverColor ?? "var(--chrome-accent,#c8a982)"} as CSSProperties;
  const body = <div ref={panel} className="ifn-panel" style={style}>
    <div className="ifn-copy">
      {content.agencyName && <h2 className="ifn-brandline">{content.agencyName}</h2>}
      {content.tagline && <p className="ifn-brandline">{content.tagline}</p>}
      <nav aria-label="Studio navigation" className="flex flex-col">
        {content.links?.map(link => <a className="ifn-link" href={link.href} key={link.href + link.label}
          onClick={event=>{ if (onNavigate) {event.preventDefault(); onNavigate(link);} else dialog()?.close(); }}>
          <span className="sr-only">{link.label}</span><span aria-hidden="true" className="ifn-label">
            {link.label.split(" ").map((word,i,words)=><span key={i}>{Array.from(word).map((char,j)=><i key={j} style={{transitionDelay:(j * (content.linkCharStagger ?? .015))+"s"}}>{char}</i>)}{i < words.length-1 ? " " : ""}</span>)}
          </span></a>)}
      </nav>
      {secondary}
    </div>
    <div className="ifn-images">{content.images?.slice(0,4).map(src=><figure key={src} className="ifn-photo"><img src={src} alt="" loading="lazy" /></figure>)}</div>
    {(content.socials?.length || content.location) ? <footer className="ifn-meta">
      {content.socials?.map(({type,href})=>{const Icon=icons[type];return <a className="ifn-social" href={href} key={type} aria-label={type}><Icon aria-hidden="true"/></a>;})}
      {content.location && <span>{content.location}</span>}</footer> : null}
  </div>;
  if (hostDialog) return body;
  return <><header className="ifn-header"><a href={config.brandHref ?? "/"}>{config.brand ?? "Hyperiux"}</a>
    <button ref={trigger} aria-label="Open menu" aria-expanded={open} onClick={()=>dialog()?.showModal()}><Menu/></button></header>
    <dialog ref={dialogRef} className="ifn-dialog" aria-label="Site menu" style={{background:config.overlayBg ?? "#101014",color:config.headerOpenColor ?? "white"}}>
      <button className="ifn-close" aria-label="Close menu" onClick={()=>dialog()?.dispatchEvent(new Event("cancel",{cancelable:true}))}><X/></button>{body}
    </dialog></>;
}
