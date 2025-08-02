'use client'
import { useState, useEffect, useRef } from 'react'

export default function MultiVMMonitor() {
  const [vms, setVms] = useState([])
  const wsRef = useRef(null)
  
  // 添加新虚拟机
  const addNewVM = () => {
    setVms(prev => [...prev, {
      id: `vm${prev.length + 1}`,
      host: '',
      username: 'root',
      password: '',
      metrics: [],
      connected: false
    }])
  }
  
  // 连接虚拟机
  const connectVM = (vmId) => {
    const vm = vms.find(v => v.id === vmId)
    if (!vm || vm.connected) return
    
    wsRef.current.send(JSON.stringify({
      type: "add_vm",
      vm_id: vmId,
      credentials: {
        host: vm.host,
        username: vm.username,
        password: vm.password
      }
    }))
    
    // 更新状态
    setVms(prev => prev.map(v => 
      v.id === vmId ? {...v, connected: true} : v
    ));
  };
  
  // 初始化WebSocket
  useEffect(() => {
    wsRef.current = new WebSocket('ws://localhost:8000/ws');
    
    wsRef.current.onmessage = (event) => {
      const data = JSON.parse(event.data);
      
      if (data.type === 'vm_metrics') {
        // 更新虚拟机指标
        setVms(prev => prev.map(vm => {
          if (vm.id === data.vm_id) {
            const metrics = [...vm.metrics, data].slice(-60);
            return {...vm, metrics};
          }
          return vm;
        }));
      }
    };
    
    return () => {
      if (wsRef.current) wsRef.current.close();
    };
  }, []);
  
  // 更新虚拟机配置
  const updateVMConfig = (vmId, field, value) => {
    setVms(prev => prev.map(vm => {
      if (vm.id === vmId) {
        return {...vm, [field]: value};
      }
      return vm;
    }));
  };
  
  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">虚拟机性能监控</h1>
        <button 
          onClick={addNewVM}
          className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded"
        >
          添加虚拟机
        </button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {vms.map(vm => (
          <div key={vm.id} className="bg-white rounded-lg shadow-md p-4">
            <div className="mb-4">
              <h2 className="text-lg font-semibold mb-2">虚拟机 {vm.id}</h2>
              
              {!vm.connected ? (
                <div className="space-y-3">
                  <div>
                    <label className="block text-sm mb-1">主机IP</label>
                    <input
                      type="text"
                      value={vm.host}
                      onChange={(e) => updateVMConfig(vm.id, 'host', e.target.value)}
                      className="w-full border rounded px-3 py-2"
                      placeholder="192.168.1.100"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm mb-1">用户名</label>
                    <input
                      type="text"
                      value={vm.username}
                      onChange={(e) => updateVMConfig(vm.id, 'username', e.target.value)}
                      className="w-full border rounded px-3 py-2"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm mb-1">密码</label>
                    <input
                      type="password"
                      value={vm.password}
                      onChange={(e) => updateVMConfig(vm.id, 'password', e.target.value)}
                      className="w-full border rounded px-3 py-2"
                    />
                  </div>
                  
                  <button
                    onClick={() => connectVM(vm.id)}
                    disabled={!vm.host || !vm.password}
                    className={`w-full py-2 rounded ${
                      vm.host && vm.password 
                        ? 'bg-blue-600 hover:bg-blue-700 text-white' 
                        : 'bg-gray-300 text-gray-500'
                    }`}
                  >
                    连接
                  </button>
                </div>
              ) : (
                <div>
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-green-600 font-medium">
                      已连接: {vm.host}
                    </span>
                  </div>
                  
                  {vm.metrics.length > 0 && (
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span>CPU使用率:</span>
                        <span className="font-bold">
                          {vm.metrics[vm.metrics.length - 1].cpu}%
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>内存使用率:</span>
                        <span className="font-bold">
                          {vm.metrics[vm.metrics.length - 1].memory}%
                        </span>
                      </div>
                    </div>
                  )}
                  
                  <div className="mt-4 h-40 overflow-y-auto border rounded p-2">
                    {vm.metrics.map((metric, i) => (
                      <div key={i} className="text-sm py-1">
                        [{new Date(metric.timestamp).toLocaleTimeString()}] 
                        CPU: {metric.cpu}%, Mem: {metric.memory}%
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}