import {createRoot} from "react-dom/client";
import {useLayoutEffect,useRef,useState} from "react";
import ImmersiveFullscreenNav from "@/components/ui/immersive-full-screen-nav";

const drawer = document.querySelector<HTMLDialogElement>("#mobile-drawer")!;
const original = drawer.querySelector<HTMLElement>(".studio-menu-body")!;
const anchors = Array.from(original.querySelectorAll<HTMLAnchorElement>(".studio-menu-links a"));
const readLinks = () => anchors.map(a=>({label:a.textContent!.trim(),href:a.hash}));
const secondary = original.querySelector<HTMLElement>(".studio-menu-secondary")!;
const booking = original.querySelector<HTMLAnchorElement>(".studio-menu-feature a")!;
function StudioMenu() {
  const [links,setLinks] = useState(readLinks);
  const slot = useRef<HTMLDivElement>(null);
  useLayoutEffect(()=>{
    slot.current!.append(secondary);
    drawer.querySelector(".studio-menu-access")!.prepend(booking);
    original.hidden = true;
    drawer.classList.add("immersive-ready");
    const observer = new MutationObserver(()=>setLinks(readLinks()));
    observer.observe(original,{characterData:true,subtree:true,childList:true});
    setLinks(readLinks());
    return ()=>{
      observer.disconnect();
      original.querySelector(".studio-menu-feature")!.append(booking);
      original.firstElementChild!.append(secondary);
      original.hidden=false;
      drawer.classList.remove("immersive-ready");
    };
  },[]);
  return <ImmersiveFullscreenNav hostDialog={drawer} clipOrigin="left" closeDuration={.45}
    navContent={{links}}
    secondary={<div ref={slot}/>}
    onNavigate={link=>anchors.find(a=>a.hash===link.href)?.click()}/>;
}
const mount = document.createElement("div");
mount.className="ifn-mount";
original.before(mount);
createRoot(mount).render(<StudioMenu/>);
