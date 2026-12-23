import config from '../../../admin/config.yml?raw';

export function GET() {
  return new Response(config, { headers: { 'Content-Type': 'text/yaml; charset=utf-8' } });
}
