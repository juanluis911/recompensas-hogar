export type Role = "admin" | "miembro";

export interface FamilyMember {
  id: string;
  nombre: string;
  rol: Role;
  avatar_color: string;
  activo?: boolean;
}

export interface TaskCatalogItem {
  id: string;
  nombre: string;
  precio: number;
  requiere_area: boolean;
  opciones_area: string[];
  activo: boolean;
  creado_en?: string;
}

export type TaskLogEstado = "pendiente" | "aprobada" | "rechazada";

export interface TaskLog {
  id: string;
  family_member_id: string;
  task_catalog_id: string;
  area: string | null;
  fecha_realizada: string;
  precio_aplicado: number;
  foto_evidencia_url: string | null;
  estado: TaskLogEstado;
  comentario_admin: string | null;
  creado_en: string;
  task_catalog?: TaskCatalogItem;
  family_members?: FamilyMember;
}

export interface WeeklySettlement {
  id: string;
  semana_inicio: string;
  semana_fin: string;
  family_member_id: string;
  total_calculado: number;
  estado: "abierta" | "pagada";
  pagado_en: string | null;
}
