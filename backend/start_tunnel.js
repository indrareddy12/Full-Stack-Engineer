const localtunnel = require('localtunnel');

async function start() {
  const port = process.argv[2] ? parseInt(process.argv[2], 10) : 5000;
  console.log(`Starting localtunnel for port ${port}...`);
  
  const connect = async () => {
    try {
      const tunnel = await localtunnel({ port: port });
      console.log(`[PORT ${port}] tunnel_url: ${tunnel.url}`);
      
      tunnel.on('error', (err) => {
        console.error(`[PORT ${port}] Tunnel error:`, err.message);
      });
      
      tunnel.on('close', () => {
        console.log(`[PORT ${port}] Tunnel closed. Attempting reconnect...`);
        setTimeout(connect, 3000);
      });
    } catch (err) {
      console.error(`[PORT ${port}] Failed to start tunnel:`, err.message);
      setTimeout(connect, 5000);
    }
  };

  await connect();
  
  // Keep the process alive indefinitely
  setInterval(() => {}, 60000);
}

start();

