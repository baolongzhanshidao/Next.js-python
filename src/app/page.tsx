import Image from "next/image";
import VMMonitor from "@/components/chesi";
import css from "@/style/shou.module.css";
import MultiUserVMMonitor from '@/components/chechesi'
 
export default async function Home() {
    return (
    <>
    <MultiUserVMMonitor/>
    </>
  );
}
