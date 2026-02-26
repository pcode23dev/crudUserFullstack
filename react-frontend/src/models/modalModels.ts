import type { IUser } from "./userModels";

export interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    mgs?: { tipo: string; mensagem: string };
    user: IUser | null;
}

export interface ModalPropsConfirm {
    isOpen: boolean;
    onClose: () => void;
    children: React.ReactNode;
    mgs?: { tipo: string; mensagem: string };
}