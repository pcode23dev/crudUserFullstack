import type { ModalProps } from "../models/modalModels";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faXmark, faUser, faEnvelope, faPhone, faCalendar, faCircleCheck, faCircleXmark } from "@fortawesome/free-solid-svg-icons";

export default function ComponentModalViews({ isOpen, onClose, user }: ModalProps) {
    if (!isOpen) return null;
    if (!user) return null;

    return (
        <div  className="fixed inset-0 bg-black bg-opacity flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl mx-4 overflow-hidden border border-blue-100">
                {/* Header do Modal */}
                <div className="flex items-center justify-between py-4 px-6 border-b border-blue-100">
                    <h2 className="text-sm font-semibold text-blue-900">Detalhes do Usuário</h2>
                    <button 
                        onClick={onClose}
                        className="w-8 h-8 rounded-xl border border-blue-100 bg-white text-blue-400 text-sm flex items-center justify-center hover:bg-blue-50 transition"
                    >
                        <FontAwesomeIcon icon={faXmark} className="text-sm" />
                    </button>
                </div>

                {/* Conteúdo do Modal */}
                <div className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-[120px_1fr] gap-6">
                        {/* Avatar Lado esquerdo */}
                        <div className="flex flex-col items-center gap-3">
                            <div className="w-24 h-24 rounded-xl shadow-md shadow-blue-100 overflow-hidden border-2 border-blue-100">
                                <img 
                                    src={`${user.imagem != 'default.png' ? `http://localhost:3000/uploads/avatars/${user.imagem}` : "../src/assets/default.png"}`} 
                                    alt="Avatar" 
                                    className="w-full h-full object-cover"
                                />
                            </div>
                            <span className="text-xs font-medium text-blue-400 bg-blue-50 px-3 py-1 rounded-full">
                                {user.estado ? "Ativo" : "Inativo"}
                            </span>
                        </div>

                        {/* Informações do Usuário */}
                        <div className="space-y-4">
                            {/* Nome Completo */}
                            <div className="flex flex-col gap-1.5">
                                <label className="text-[0.68rem] font-semibold uppercase tracking-widest text-slate-400">
                                    Nome Completo
                                </label>
                                <div className="relative">
                                    <FontAwesomeIcon icon={faUser} className="absolute left-3 top-1/2 -translate-y-1/2 text-blue-300 text-xs pointer-events-none" />
                                    <div className="w-full pl-8 pr-3 py-2.5 border border-blue-100 rounded-xl text-sm text-slate-700 bg-blue-50/60">
                                        {user.nome}
                                    </div>
                                </div>
                            </div>

                            {/* Email */}
                            <div className="flex flex-col gap-1.5">
                                <label className="text-[0.68rem] font-semibold uppercase tracking-widest text-slate-400">
                                    E-mail
                                </label>
                                <div className="relative">
                                    <FontAwesomeIcon icon={faEnvelope} className="absolute left-3 top-1/2 -translate-y-1/2 text-blue-300 text-xs pointer-events-none" />
                                    <div className="w-full pl-8 pr-3 py-2.5 border border-blue-100 rounded-xl text-sm text-slate-700 bg-blue-50/60">
                                        {user.email}
                                    </div>
                                </div>
                            </div>

                            {/* Telefone */}
                            <div className="flex flex-col gap-1.5">
                                <label className="text-[0.68rem] font-semibold uppercase tracking-widest text-slate-400">
                                    Telefone
                                </label>
                                <div className="relative">
                                    <FontAwesomeIcon icon={faPhone} className="absolute left-3 top-1/2 -translate-y-1/2 text-blue-300 text-xs pointer-events-none" />
                                    <div className="w-full pl-8 pr-3 py-2.5 border border-blue-100 rounded-xl text-sm text-slate-700 bg-blue-50/60">
                                        {user.telefone}
                                    </div>
                                </div>
                            </div>

                            {/* Data de Criação */}
                            <div className="flex flex-col gap-1.5">
                                <label className="text-[0.68rem] font-semibold uppercase tracking-widest text-slate-400">
                                    Criado em
                                </label>
                                <div className="relative">
                                    <FontAwesomeIcon icon={faCalendar} className="absolute left-3 top-1/2 -translate-y-1/2 text-blue-300 text-xs pointer-events-none" />
                                    <div className="w-full pl-8 pr-3 py-2.5 border border-blue-100 rounded-xl text-sm text-slate-700 bg-blue-50/60">
                                        {new Date(user.criado_em).toLocaleDateString('pt-BR', {
                                            day: '2-digit',
                                            month: '2-digit',
                                            year: 'numeric'
                                        })}
                                    </div>
                                </div>
                            </div>

                            {/* Status com ícone */}
                            <div className="flex items-center gap-2 mt-2">
                                <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium ${
                                    user.estado 
                                        ? 'bg-green-50 text-green-600' 
                                        : 'bg-red-50 text-red-600'
                                }`}>
                                    <FontAwesomeIcon 
                                        icon={user.estado ? faCircleCheck : faCircleXmark} 
                                        className="text-xs" 
                                    />
                                    <span>{user.estado ? 'Usuário Ativo' : 'Usuário Inativo'}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}