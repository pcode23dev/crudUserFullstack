import { Link, useNavigate, useLocation } from "react-router-dom";
import { useRef, useState, useEffect } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faUser, faFloppyDisk, faHome, faEnvelope } from "@fortawesome/free-regular-svg-icons";
import { faChevronDown, faRotateRight, faXmark, faArrowLeft } from "@fortawesome/free-solid-svg-icons";

type Country = { name: string; code: string; flag: string; }

export default function PageEditUser() {
    const navigate = useNavigate();
    const location = useLocation();

    // Pegar o usuário do state (passado pelo Link)
    const userFromState = location.state?.userData;

    const [open, setOpen] = useState(false);
    const [editEmail, setEditEmail] = useState(false);
    const [countries, setCountries] = useState<Country[]>([]);
    const [selectedCode, setSelectedCode] = useState<Country | null>(null);
    const [nome, setNome] = useState("");
    const [sobrenome, setSobrenome] = useState("");
    const [email, setEmail] = useState("");
    const [telefoneSemCodigo, setTelefoneSemCodigo] = useState("");
    const [ufile, setFile] = useState<File | null>(null);
    const [msg, setMsg] = useState({ mensagem: "", tipo: "" });
    const [saving, setSaving] = useState(false);

    const [avatar, setAvatar] = useState<string>("../src/assets/default.png");
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Verificar se recebeu o usuário via state
    useEffect(() => {
        if (!userFromState) {
            setMsg({
                tipo: "erro",
                mensagem: "Nenhum usuário selecionado para edição. Redirecionando..."
            });

            // Redirecionar após 2 segundos
            setTimeout(() => {
                navigate("/");
            }, 2000);
        }
    }, [userFromState, navigate]);

    // Carregar países
    useEffect(() => {
        fetch("https://restcountries.com/v3.1/all?fields=name,idd,flags")
            .then((res) => res.json())
            .then((data) => {
                const formatted = data
                    .filter((c: any) => c.idd?.root)
                    .map((c: any) => ({
                        name: c.name.common,
                        code: c.idd.root + (c.idd.suffixes?.[0] || ""),
                        flag: c.flags?.png,
                    }))
                    .sort((a: Country, b: Country) => a.name.localeCompare(b.name));
                setCountries(formatted);
            });
    }, []);

    // Carregar dados do usuário quando os países estiverem disponíveis
    useEffect(() => {
        if (userFromState && countries.length > 0) {
            preencherDadosUsuario();
        }
    }, [userFromState, countries]);

    const preencherDadosUsuario = () => {
        if (!userFromState) return;

        try {
            // Separar nome e sobrenome
            const nomeParts = userFromState.nome?.split(" ") || ["", ""];
            setNome(nomeParts[0] || "");
            setSobrenome(nomeParts.slice(1).join(" ") || "");
            setEmail(userFromState.email || "");

            // Processar telefone
            if (userFromState.telefone) {
                const telefoneCompleto = userFromState.telefone;
                // Encontrar o código do país
                const countryCode = countries.find(c => telefoneCompleto.startsWith(c.code));

                if (countryCode) {
                    setSelectedCode(countryCode);
                    setTelefoneSemCodigo(telefoneCompleto.replace(countryCode.code, ""));
                } else {
                    // Se não encontrar o código, colocar o telefone completo
                    setTelefoneSemCodigo(telefoneCompleto);
                    // Selecionar Angola como padrão
                    const angola = countries.find(c => c.name === "Angola");
                    if (angola) setSelectedCode(angola);
                }
            }

            // Carregar avatar
            if (userFromState.imagem && userFromState.imagem !== 'default.png') {
                setAvatar(`http://localhost:3000/uploads/avatars/${userFromState.imagem}`);
            }

        } catch (error) {
            console.error("Erro ao preencher dados:", error);
            setMsg({ tipo: "erro", mensagem: "Erro ao carregar dados do usuário" });
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
            setAvatar(URL.createObjectURL(e.target.files[0]));
        }
    };

    const handleSubmit = async () => {
        if (!userFromState) {
            setMsg({ tipo: "erro", mensagem: "Usuário não encontrado" });
            return;
        }

        if (!nome || !sobrenome || !email || !telefoneSemCodigo) {
            setMsg({ tipo: "erro", mensagem: "Preencha todos os campos obrigatórios!" });
            return;
        }

        if (!selectedCode) {
            setMsg({ tipo: "erro", mensagem: "Selecione o código do país!" });
            return;
        }

        setSaving(true);
        try {
            const formData = new FormData();
            formData.append("nome", nome + " " + sobrenome);
            formData.append("email", email);
            formData.append("telefone", selectedCode.code + telefoneSemCodigo);
            if (ufile) formData.append("avatar", ufile);

            console.log("Enviando dados para:", `http://localhost:3000/user/${userFromState.id}`);

            const res = await fetch(`http://localhost:3000/user/${userFromState.id}`, {
                method: "PUT",
                body: formData,
            });

            // Verificar se a resposta é JSON antes de tentar parsear
            const contentType = res.headers.get("content-type");

            if (!res.ok) {
                let errorMessage = `Erro ${res.status}: ${res.statusText}`;

                if (contentType && contentType.includes("application/json")) {
                    const errorData = await res.json();
                    errorMessage = errorData.error || errorData.message || errorMessage;
                } else {
                    // Se não for JSON, pegar o texto da resposta
                    const textError = await res.text();
                    console.error("Resposta não-JSON:", textError);
                    errorMessage = `Erro no servidor (${res.status})`;
                }

                setMsg({ tipo: "erro", mensagem: errorMessage });
                return;
            }

            // Verificar se há conteúdo antes de fazer parse
            let data;
            if (contentType && contentType.includes("application/json") && res.status !== 204) {
                data = await res.json();
            } else {
                data = { message: "Usuário atualizado com sucesso!" };
            }

            setMsg({ tipo: "sucesso", mensagem: "Usuário atualizado com sucesso!" });

            
            setTimeout(() => {
                navigate("/");
            }, 2000);

            console.log("Usuário atualizado:", data);
        } catch (err: any) {
            console.error("Erro detalhado:", err);
            setMsg({ tipo: "erro", mensagem: err.message || "Erro inesperado ao atualizar usuário." });
        } finally {
            setSaving(false);
        }
    };

    const handleRemove = () => {
        setAvatar("../src/assets/default.png");
        setFile(null);
    };

    // Se não tiver usuário, mostrar mensagem de erro
    if (!userFromState) {
        return (
            <div className="min-h-screen bg-gray-50 p-8 font-sans flex items-center justify-center">
                <div className="bg-white rounded-2xl shadow-lg shadow-blue-100 p-8 max-w-md text-center">
                    <div className="text-red-500 text-5xl mb-4">⚠️</div>
                    <h2 className="text-xl font-bold text-gray-800 mb-2">Usuário não encontrado</h2>
                    <p className="text-gray-600 mb-4">Nenhum usuário foi selecionado para edição.</p>
                    <p className="text-sm text-gray-400 mb-6">Redirecionando para a página inicial...</p>
                    <Link
                        to="/"
                        className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm px-6 py-2.5 rounded-xl transition"
                    >
                        <FontAwesomeIcon icon={faHome} className="text-sm" />
                        Ir para Home
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 p-8 font-sans">
            <div className="flex flex-col max-w-6xl mx-auto">
                <div className="flex text-sm justify-between items-center mb-6">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => navigate("/")}
                            className="w-8 h-8 rounded-xl border border-blue-100 bg-white text-blue-400 text-sm flex items-center justify-center hover:bg-blue-50 transition"
                        >
                            <FontAwesomeIcon icon={faArrowLeft} className="text-xs" />
                        </button>
                        <h1 className="font-bold text-gray-800">Editar Usuário</h1>
                    </div>
                    <Link to="/" className="bg-blue-500 hover:bg-blue-400 transition-colors text-white font-bold py-2 px-4 rounded">
                        <FontAwesomeIcon icon={faHome} className="text-sm" />
                    </Link>
                </div>

                <div className="flex items-center justify-center">
                    <div className="bg-white shadow-lg shadow-blue-100 rounded-2xl w-full">
                        <div className="grid grid-cols-1 md:grid-cols-[200px_1fr] gap-2 p-7 items-center">
                            {/* Avatar Lado esquerdo */}
                            <div className="flex flex-col items-center gap-3 py-7">
                                <div
                                    onClick={() => fileInputRef.current?.click()}
                                    className="w-28 h-28 rounded-full shadow-md shadow-gray-50 overflow-hidden flex items-center justify-center cursor-pointer hover:opacity-90 transition border-2 border-blue-100"
                                >
                                    <img src={avatar} alt="Avatar" className="w-full h-full object-cover" />
                                </div>
                                <input
                                    type="file"
                                    accept="image/*"
                                    ref={fileInputRef}
                                    onChange={handleFileChange}
                                    className="hidden"
                                />
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => fileInputRef.current?.click()}
                                        className="w-9 h-9 rounded-xl border border-blue-100 bg-white text-blue-400 text-sm flex items-center justify-center hover:bg-blue-50 transition"
                                    >
                                        <FontAwesomeIcon icon={faRotateRight} className="text-xs" />
                                    </button>
                                    <button
                                        onClick={handleRemove}
                                        className="w-9 h-9 rounded-xl border border-blue-100 bg-white text-blue-400 text-sm flex items-center justify-center hover:bg-blue-50 transition"
                                    >
                                        <FontAwesomeIcon icon={faXmark} className="text-xs" />
                                    </button>
                                </div>
                            </div>

                            {/* Formulário Lado direito*/}
                            <div className="flex flex-col gap-0">
                                <p className="text-base font-semibold text-blue-900 mb-5">Editar Informações</p>

                                <div className="mb-2">
                                    {msg.mensagem && (
                                        <>
                                            {setTimeout(() => setMsg({ tipo: "", mensagem: "" }), 4000)}
                                            <div className={`text-sm mb-2 p-2 rounded ${msg.tipo === "sucesso"
                                                    ? "text-green-700 bg-green-50"
                                                    : "text-red-700 bg-red-50"
                                                }`}>
                                                {msg.mensagem}
                                            </div>
                                        </>
                                    )}
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                                    <div className="flex flex-col gap-1.5">
                                        <label className="text-[0.68rem] font-semibold uppercase tracking-widest text-slate-400">
                                            Primeiro Nome <span className="text-blue-500">*</span>
                                        </label>
                                        <div className="relative">
                                            <FontAwesomeIcon icon={faUser} className="absolute left-3 top-1/2 -translate-y-1/2 text-blue-300 text-xs pointer-events-none" />
                                            <input
                                                value={nome}
                                                onChange={(e) => setNome(e.target.value)}
                                                type="text"
                                                placeholder="Usuario"
                                                className="w-full pl-8 pr-3 py-2.5 border border-blue-100 rounded-xl text-sm text-slate-700 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition placeholder:text-slate-300"
                                            />
                                        </div>
                                    </div>

                                    <div className="flex flex-col gap-1.5">
                                        <label className="text-[0.68rem] font-semibold uppercase tracking-widest text-slate-400">
                                            Sobrenome <span className="text-blue-500">*</span>
                                        </label>
                                        <div className="relative">
                                            <FontAwesomeIcon icon={faUser} className="absolute left-3 top-1/2 -translate-y-1/2 text-blue-300 text-xs pointer-events-none" />
                                            <input
                                                value={sobrenome}
                                                onChange={(e) => setSobrenome(e.target.value)}
                                                type="text"
                                                placeholder="Teste"
                                                className="w-full pl-8 pr-3 py-2.5 border border-blue-100 rounded-xl text-sm text-slate-700 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition placeholder:text-slate-300"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="flex flex-col gap-1.5 mb-4">
                                    <label className="text-[0.68rem] font-semibold uppercase tracking-widest text-slate-400">
                                        Telefone <span className="text-blue-500">*</span>
                                    </label>
                                    <div className="relative">
                                        <div className="flex border border-blue-100 rounded-xl focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-blue-100 transition overflow-hidden">
                                            <button
                                                type="button"
                                                onClick={() => setOpen((v) => !v)}
                                                className="flex items-center gap-1.5 px-3 py-2.5 bg-blue-50/60 border-r border-blue-100 text-sm font-bold text-blue-800 whitespace-nowrap hover:bg-blue-50 transition justify-between "
                                            >
                                                {selectedCode ? (
                                                    <>
                                                        <img
                                                            src={selectedCode.flag}
                                                            alt={selectedCode.name}
                                                            className="w-4 h-3 object-cover inline-block rounded-sm"
                                                        />
                                                        <span>{selectedCode.code}</span>
                                                    </>
                                                ) : (
                                                    <span>Carregando...</span>
                                                )}
                                                <FontAwesomeIcon icon={faChevronDown} className={`text-xs transition ${open ? "rotate-180" : ""}`} />
                                            </button>

                                            <input
                                                maxLength={9}
                                                value={telefoneSemCodigo}
                                                onChange={(e) => setTelefoneSemCodigo(e.target.value)}
                                                type="tel"
                                                className="flex-1 px-3 py-2.5 text-sm text-slate-700 outline-none bg-transparent placeholder:text-slate-300"
                                                placeholder="9XX XXX XXX"
                                            />
                                        </div>
                                        {open && (
                                            <div className="absolute top-[calc(100%+6px)] left-0 z-50 bg-white border border-blue-100 rounded-xl shadow-lg shadow-blue-100 min-w-full max-h-60 overflow-y-auto">
                                                {countries.map((c) => (
                                                    <div
                                                        key={c.code}
                                                        onClick={() => {
                                                            setSelectedCode(c);
                                                            setOpen(false);
                                                        }}
                                                        className="flex items-center justify-between px-4 py-2 text-sm text-start text-slate-700 hover:bg-blue-50 cursor-pointer"
                                                    >
                                                        <span>
                                                            <img src={c.flag} alt={c.name} className="w-4 h-3 object-cover inline-block mr-2 rounded-sm" />
                                                            {c.name}
                                                        </span>
                                                        <span className="font-bold text-blue-600 text-xs">{c.code}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div className="flex flex-col gap-1.5 mb-4">
                                    <label className="text-[0.68rem] font-semibold uppercase tracking-widest text-slate-400">
                                        E-mail <span className="text-blue-500">*</span>
                                    </label>
                                    <div className="flex items-center gap-3">
                                        <div className="relative flex-1">
                                            <FontAwesomeIcon icon={faEnvelope} className="absolute left-3 top-1/2 -translate-y-1/2 text-blue-300 text-xs pointer-events-none" />
                                            <input
                                                value={email}
                                                onChange={(e) => setEmail(e.target.value)}
                                                type="email"
                                                readOnly={!editEmail}
                                                className={`w-full pl-8 pr-3 py-2.5 border rounded-xl text-sm text-slate-700 outline-none transition placeholder:text-slate-300 ${editEmail
                                                        ? "border-blue-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 bg-white"
                                                        : "border-blue-100 bg-blue-50/60 cursor-not-allowed"
                                                    }`}
                                            />
                                        </div>
                                        <button
                                            onClick={() => setEditEmail(!editEmail)}
                                            className="text-sm font-semibold text-blue-500 hover:text-blue-400 whitespace-nowrap transition"
                                        >
                                            {editEmail ? "Cancelar" : "Alterar"}
                                        </button>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between mt-6 flex-wrap gap-3">
                                    <span className="text-xs text-slate-300">
                                        <span className="text-blue-400">*</span> Campos obrigatórios
                                    </span>
                                    <button
                                        onClick={handleSubmit}
                                        disabled={saving}
                                        className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm px-8 py-2.5 rounded-xl shadow-md shadow-blue-200 transition disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        <FontAwesomeIcon icon={faFloppyDisk} className="text-sm" />
                                        {saving ? "Salvando..." : "Atualizar"}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}