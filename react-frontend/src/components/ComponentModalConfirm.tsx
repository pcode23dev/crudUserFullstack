import type { ModalPropsConfirm } from "../models/modalModels";

export default function ComponentModalConfirm({ isOpen, children}: ModalPropsConfirm) {

    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
            <div className="bg-white rounded-lg shadow-lg p-6 w-96">
                {children}
            </div>
        </div>
    );

}