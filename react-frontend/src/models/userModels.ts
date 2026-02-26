// Entidade completa (dados vindos do backend)
export interface IUser {
  id: number;
  nome: string;
  email: string;
  telefone: string;
  estado: boolean;
  imagem: string;
  criado_em: string;
}

// DTOs para operações específicas
export interface ICreateUserDTO {
  nome: string;
  email: string;
  telefone: string;
  imagem: File | null;
}

export interface IUpdateUserDTO {
  nome?: string;
  email?: string;
  telefone?: string;
  estado?: boolean;
  imagem?: File | null;
}
