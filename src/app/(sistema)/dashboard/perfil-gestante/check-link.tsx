"use client";
import Link,{useLinkStatus} from "next/link";
import { ArrowRight, LoaderCircle } from "lucide-react";
import styles from "./profile.module.css";
function CheckLabel(){
 const {pending}=useLinkStatus();
 return <span className={styles.checkLabel} data-pending={pending?"true":undefined} aria-live="polite">{pending?<><LoaderCircle className={styles.checkSpin} size={15} aria-hidden="true"/>Abrindo…</>:<>Conferir <ArrowRight size={15} aria-hidden="true"/></>}</span>;
}
export function CheckLink({href}:{href:string}){
 return <Link href={href} prefetch={false} className={styles.checkLink}><CheckLabel/></Link>;
}
