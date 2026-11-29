const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3001').replace(/\/+$/, '');

export interface DashboardBucket {
  _id: string;
  total: number;
}

export interface SuperDashboardResponse {
  ok: boolean;
  resumen: any;
  ultimosReportes: any[];
  graficos: {
    reportesPorPrioridad: DashboardBucket[];
    reportesPorEstado: DashboardBucket[];
    reportesPorCategoria: DashboardBucket[];
  };
  [key: string]: any;
}

function normalizeBuckets(rawList: unknown): DashboardBucket[] {
  if (!Array.isArray(rawList)) return [];
  return rawList.map((item: any) => ({
    _id: String(item?._id ?? ''),
    total: Number(item?.total ?? 0),
  }));
}

class SuperApiFacade {
  private readonly baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  private async request<T>(path: string, init?: RequestInit): Promise<T> {
    const response = await fetch(`${this.baseUrl}${path}`, {
      ...init,
      headers: {
        Accept: 'application/json',
        ...(init?.headers || {}),
      },
    });

    if (!response.ok) {
      let detail = '';
      try {
        const errBody = await response.json();
        detail = errBody?.message || errBody?.error || '';
      } catch {
        // Si el cuerpo no es JSON, conservamos el error base
      }
      throw new Error(detail ? `Error al consultar ${path}: ${detail}` : `Error al consultar ${path}`);
    }

    return response.json() as Promise<T>;
  }

  async getDashboard(): Promise<SuperDashboardResponse> {
    const data = await this.request<any>('/api/super/dashboard');
    return {
      ...data,
      ok: typeof data?.ok === 'boolean' ? data.ok : true,
      resumen: data?.resumen ?? {},
      ultimosReportes: Array.isArray(data?.ultimosReportes) ? data.ultimosReportes : [],
      graficos: {
        reportesPorPrioridad: normalizeBuckets(data?.graficos?.reportesPorPrioridad),
        reportesPorEstado: normalizeBuckets(data?.graficos?.reportesPorEstado),
        reportesPorCategoria: normalizeBuckets(data?.graficos?.reportesPorCategoria),
      },
    };
  }

  async getClientes<T = any>(): Promise<{ clientes: T[] }> {
    const data = await this.request<{ clientes?: T[] } | T[]>('/api/super/clientes');
    if (Array.isArray(data)) return { clientes: data };
    return { clientes: Array.isArray(data?.clientes) ? data.clientes : [] };
  }

  async getUsuarios<T = any>(): Promise<{ usuarios: T[] }> {
    const data = await this.request<{ usuarios?: T[] } | T[]>('/api/super/usuarios');
    if (Array.isArray(data)) return { usuarios: data };
    return { usuarios: Array.isArray(data?.usuarios) ? data.usuarios : [] };
  }

  async getReportes<T = any>(): Promise<{ reportes: T[] }> {
    const data = await this.request<{ reportes?: T[] } | T[]>('/api/super/reportes');
    if (Array.isArray(data)) return { reportes: data };
    return { reportes: Array.isArray(data?.reportes) ? data.reportes : [] };
  }

  async getHeatmap<T = any>(): Promise<T> {
    return this.request<T>('/api/ia/heatmap');
  }
}

const superApiFacade = new SuperApiFacade(API_URL);

export const getSuperDashboard = () => superApiFacade.getDashboard();
export const getSuperClientes = <T = any>() => superApiFacade.getClientes<T>();
export const getSuperUsuarios = <T = any>() => superApiFacade.getUsuarios<T>();
export const getSuperReportes = <T = any>() => superApiFacade.getReportes<T>();
export const getIAHeatmap = <T = any>() => superApiFacade.getHeatmap<T>();