'use client'
import { useState, useEffect, useRef, JSXElementConstructor, Key, ReactElement, ReactNode, ReactPortal } from 'react';
export default function VMMonitor() {
  interface Cart{
    id:number
    
  }
  const [connectionInfo, setConnectionInfo] = useState({
    host: '',
    username: 'root',
    password: ''
  });
  const [isConnected, setIsConnected] = useState(false);
  const [metrics, setMetrics] = useState<any>([]);
  const [error, setError] = useState('');
  const [clientId] = useState(() => Math.random().toString(36).substr(2, 9));
  const wsRef = useRef<any>(null);

  // 初始化WebSocket连接
  const connectWebSocket = () => {

    wsRef.current = new WebSocket(`ws://localhost:8000/ws/${clientId}`);
    
    wsRef.current.onopen = () => {
      // 发送虚拟机凭证
      wsRef.current.send(JSON.stringify(connectionInfo));
    };

    wsRef.current.onmessage = (event: { data: string; }) => {
      const data = JSON.parse(event.data);
      switch (data.type) {
        case 'connection_status':
          if (data.status === 'connected') {
            setIsConnected(true);
          }
          break;
          
        case 'vm_metrics':
          // 更新指标数据 (保留最近60条)
          setMetrics((prev: any) => {
            const newMetrics = [...prev, data];
            return newMetrics.slice(-60);
          });
          break;
          
        case 'error':
          setError(data.message);
          setIsConnected(false);
          break;
          
        default:
          console.log('Received:', data);
      }
    };
    wsRef.current.onerror = (error: any) => {
      setError('WebSocket连接错误');
      console.error('WebSocket error:', error);
    };
  };
  // 断开连接
  const disconnect = () => {
    if (wsRef.current) {
      wsRef.current.close();
      setIsConnected(false);
      setMetrics([]);
    }
  };
  // 连接/断开按钮处理
  const handleConnection = () => {
    if (isConnected) {
      disconnect();
    } else {
      setError('');
      connectWebSocket();
    }
  };
  // 组件卸载时关闭连接
  useEffect(() => {
    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, []);

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-md p-6">
        <h1 className="text-2xl font-bold mb-6">虚拟机性能监控</h1>
        
        {!isConnected ? (
          <div className="space-y-4 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">主机IP</label>
                <input
                  type="text"
                  value={connectionInfo.host}
                  onChange={e => setConnectionInfo({...connectionInfo, host: e.target.value})}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                  placeholder="192.168.1.100"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700">用户名</label>
                <input
                  type="text"
                  value={connectionInfo.username}
                  onChange={e => setConnectionInfo({...connectionInfo, username: e.target.value})}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700">密码</label>
                <input
                  type="password"
                  value={connectionInfo.password}
                  onChange={e => setConnectionInfo({...connectionInfo, password: e.target.value})}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                />
              </div>
            </div>
            
            <button
              onClick={handleConnection}
              className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded"
              disabled={!connectionInfo.host || !connectionInfo.password}
            >
              连接虚拟机
            </button>
          </div>
        ) : (
          <div className="mb-6">
            <div className="flex justify-between items-center mb-4">
              <div className="text-green-600 font-medium">
                已连接到: {connectionInfo.host} (root)
              </div>
              <button
                onClick={handleConnection}
                className="bg-red-600 hover:bg-red-700 text-white font-medium py-2 px-4 rounded"
              >
                断开连接
              </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="text-lg font-medium text-gray-700">当前状态</div>
                {metrics.length > 0 && (
                  <div className="mt-2">
                    <div className="flex justify-between">
                      <span>CPU使用率:</span>
                      <span className="font-bold">{metrics[metrics.length - 1].cpu}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>内存使用率:</span>
                      <span className="font-bold">{metrics[metrics.length - 1].memory}%</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
        
        {error && (
          <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-md">
            {error}
          </div>
        )}
        
        <div className="mb-6">
   
        </div>
        
        {isConnected && metrics.length > 0 && (
          <div className="overflow-y-auto max-h-60 border rounded p-2">
            <h3 className="font-medium mb-2">历史数据:</h3>
            {metrics.map((metric: { timestamp: string | number | Date; cpu: string | number | bigint | boolean | ReactElement<unknown, string | JSXElementConstructor<any>> | Iterable<ReactNode> | ReactPortal | Promise<string | number | bigint | boolean | ReactPortal | ReactElement<unknown, string | JSXElementConstructor<any>> | Iterable<ReactNode> | null | undefined> | null | undefined; memory: string | number | bigint | boolean | ReactElement<unknown, string | JSXElementConstructor<any>> | Iterable<ReactNode> | ReactPortal | Promise<string | number | bigint | boolean | ReactPortal | ReactElement<unknown, string | JSXElementConstructor<any>> | Iterable<ReactNode> | null | undefined> | null | undefined; }, i: Key | null | undefined) => (
              <div key={i} className="py-1 text-sm">
                [{new Date(metric.timestamp).toLocaleTimeString()}] 
                CPU: {metric.cpu}%, 
                Mem: {metric.memory}%
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}