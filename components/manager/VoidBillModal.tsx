import React, { useState } from 'react';
import { Order } from '../../types';

interface VoidBillModalProps {
    order: Order;
    onConfirm: (reason: string) => void;
    onCancel: () => void;
}

export const VoidBillModal: React.FC<VoidBillModalProps> = ({ order, onConfirm, onCancel }) => {
    const [reason, setReason] = useState('');

    return (
         <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
                <h3 className="text-xl font-semibold mb-2 text-brand-danger">Void Entire Bill</h3>
                <p className="mb-4">You are voiding Order ID: <span className="font-bold">{order.displayId}</span> for <span className="font-bold capitalize">{order.tableId.replace('-', ' ')}</span>.</p>
                <p className="mb-4 text-sm">This action is irreversible and should only be used in exceptional cases (e.g., customer complaint, system error).</p>
                <textarea
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Provide a mandatory reason for voiding this bill..."
                    className="w-full p-2 border rounded-md h-24 mb-4 focus:outline-none focus:ring-2 focus:ring-brand-primary"
                    autoFocus
                />
                <div className="flex justify-end space-x-3">
                    <button onClick={onCancel} className="px-4 py-2 bg-gray-200 rounded-md hover:bg-gray-300">Cancel</button>
                    <button onClick={() => onConfirm(reason)} disabled={!reason.trim()} className="px-4 py-2 bg-brand-danger text-white rounded-md disabled:bg-gray-400">Confirm Void Bill</button>
                </div>
            </div>
        </div>
    )
}
