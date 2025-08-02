'use client'
import axios from "axios";
import { useEffect, useRef, useState } from "react";
export default  function Home1() {
    const [shuju,newshuju] = useState<any>()
    const handleclick= async ()=>{
    const ss = await axios.get('http://localhost:8000/data').then(res=>res.data)
    newshuju(ss)
    }
    return (
    <>
    <div onClick={handleclick}>点击获取服务器状态</div>
    {shuju?
    <>
      <div>CPU占用率:{shuju.cpu_usage}% {shuju.cpu_usage>80?'建议扩容或优化':'正常'}</div>
      <div>内存使用率:{shuju.memory_usage}</div>
      <div>磁盘空间使用率:{shuju.disk_usage}</div>
    </>:null
}
    </>
  );
}