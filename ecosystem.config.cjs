module.exports = {
  apps: [
    {
      name: 'toolsflash-web',
      script: './dist/server/entry.mjs',
      node_args: '--env-file-if-exists=/var/www/toolsflash/.env',
      cwd: '/var/www/toolsflash',
      instances: 1,
      exec_mode: 'fork',
      autorestart: true,
      exp_backoff_restart_delay: 200,
      max_memory_restart: '300M',
      env: {
        NODE_ENV: 'production',
        HOST: '127.0.0.1',
        PORT: 4321,
      },
    },
  ],
};
