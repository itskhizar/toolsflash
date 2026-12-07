/**
 * PM2 Ecosystem Configuration for ToolsFlash on a 2 GB RAM AlmaLinux 9 VPS.
 * Runs single-instance fork mode for both Astro SSR blog server and Directus CMS
 * with strict memory-restart caps and exponential backoff.
 */
module.exports = {
  apps: [
    {
      name: 'toolsflash-web',
      script: './dist/server/entry.mjs',
      cwd: '/var/www/toolsflash/current',
      instances: 1,
      exec_mode: 'fork',
      autorestart: true,
      exp_backoff_restart_delay: 200,
      max_memory_restart: '300M',
      node_args: '--max-old-space-size=256',
      out_file: '/var/log/pm2/toolsflash-web-out.log',
      error_file: '/var/log/pm2/toolsflash-web-error.log',
      merge_logs: true,
      env: {
        NODE_ENV: 'production',
        HOST: '127.0.0.1',
        PORT: 4321,
      },
    },
    {
      name: 'toolsflash-directus',
      script: './node_modules/.bin/directus',
      args: 'start',
      cwd: '/opt/toolsflash/directus',
      instances: 1,
      exec_mode: 'fork',
      autorestart: true,
      exp_backoff_restart_delay: 250,
      max_memory_restart: '600M',
      node_args: '--max-old-space-size=448',
      out_file: '/var/log/pm2/toolsflash-directus-out.log',
      error_file: '/var/log/pm2/toolsflash-directus-error.log',
      merge_logs: true,
      env: {
        NODE_ENV: 'production',
      },
    },
  ],
};
