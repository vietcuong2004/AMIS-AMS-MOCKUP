import { workflowFor } from '../../../../../server/workflow.mjs';
import { roleLabels, statuses } from '@/pages/car-management/car-assignment/booking/model.js';
function action(id, phase, kind, target, options = {}, returns = false) {
    const sourceId = id.startsWith('recall') ? 'recall' : id;
    const rule = workflowFor({
        status: phase
    }).find((rule)=>rule.id === sourceId);
    if (!rule) throw new Error('Không tìm thấy chức năng ' + sourceId + ' ở ' + phase);
    return {
        id,
        label: rule.label,
        role: rule.role,
        phases: [
            phase
        ],
        kind,
        ...options,
        outcome: {
            status: rule.next,
            step: target,
            returns
        }
    };
}
const sendOutcome = {
    step: 'dispatch',
    status: 'pending'
};
const cancel = action('cancel', 'pending', 'Hủy');
cancel.phases = [
    'pending',
    'companyReview',
    'dispatchRejected',
    'approvalRejected',
    'rentalRejected'
];
const resubmit = action('resubmit', 'dispatchRejected', 'Gửi', 'dispatch', {}, true);
resubmit.phases = [
    'dispatchRejected',
    'approvalRejected',
    'rentalRejected'
];
const isTransport = (value)=>[
        [
            {
                fieldId: 'transportType',
                value
            }
        ]
    ];
const transportAction = (rule, label, value)=>({
        ...rule,
        label,
        availableWhen: isTransport(value),
        outcome: {
            ...rule.outcome,
            when: isTransport(value)
        }
    });
export const stepActions = {
    book: [
        {
            id: 'create',
            label: 'Gửi phê duyệt',
            role: 'requester',
            phases: [
                'new'
            ],
            kind: 'Gửi',
            formId: 'create',
            requirements: [
                'Đủ thông tin bắt buộc, có trưởng đoàn và ảnh đính kèm.',
                'Thời gian về sau thời gian đi.'
            ],
            outcome: sendOutcome,
            variants: [
                {
                    ...sendOutcome,
                    button: 'Gửi phê duyệt',
                    when: [
                        [
                            {
                                fieldId: 'requestedDispatchMethod',
                                value: 'company'
                            }
                        ],
                        [
                            {
                                fieldId: 'requestedDispatchMethod',
                                value: 'selfManaged'
                            },
                            {
                                fieldId: 'requestedTransportType',
                                value: 'rental'
                            }
                        ]
                    ]
                },
                {
                    ...sendOutcome,
                    button: 'Gửi',
                    when: [
                        [
                            {
                                fieldId: 'requestedDispatchMethod',
                                value: 'selfManaged'
                            },
                            {
                                fieldId: 'requestedTransportType',
                                value: 'public'
                            }
                        ]
                    ]
                }
            ]
        },
        cancel,
        resubmit
    ],
    dispatch: [
        action('company', 'pending', 'Cập nhật', 'dispatch'),
        action('selfManaged', 'pending', 'Gửi', 'transport'),
        action('sendApproval', 'companyReview', 'Gửi', 'companyApproval', {
            formId: 'sendApproval',
            requirements: [
                'Chọn người phê duyệt.'
            ]
        }),
        action('rejectDispatch', 'companyReview', 'Từ chối', 'book', {
            formId: 'rejectDispatch',
            requirements: [
                'Nhập lý do từ chối.'
            ]
        }, true)
    ],
    companyApproval: [
        action('approveCompany', 'approvalPending', 'Phê duyệt', 'assign'),
        action('rejectCompany', 'approvalPending', 'Từ chối', 'book', {}, true)
    ],
    assign: [
        action('assign', 'companyApproved', 'Xác nhận', 'confirmDriver', {
            formId: 'assign',
            requirements: [
                'Chọn xe và tài xế hợp lệ.',
                'Xe chưa có lịch trùng với chuyến đi.'
            ]
        }),
        action('recallCompany', 'companyApproved', 'Thu hồi', 'dispatch', {}, true)
    ],
    confirmDriver: [
        action('confirmDriver', 'assigned', 'Xác nhận', 'startKm')
    ],
    startKm: [
        action('sendStartKm', 'driverConfirmed', 'Gửi', 'receive', {
            formId: 'sendStartKm',
            requirements: [
                'Km đầu hợp lệ và không âm.'
            ]
        })
    ],
    receive: [
        action('receive', 'ready', 'Xác nhận', 'finishDrive')
    ],
    finishDrive: [
        action('finishDrive', 'active', 'Gửi', 'returnVehicle', {
            formId: 'finishDrive',
            requirements: [
                'Km cuối không thấp hơn km đầu.',
                'Chi phí phát sinh không âm.'
            ]
        })
    ],
    returnVehicle: [
        action('returnVehicle', 'returnPending', 'Xác nhận', undefined, {
            formId: 'returnVehicle',
            requirements: [
                'Khai báo tình trạng xe và chọn đánh giá từ 1 đến 5 sao.'
            ]
        })
    ],
    transport: [
        transportAction(action('publicTransport', 'self', 'Gửi', undefined, {
            formId: 'transportMain'
        }), 'Gửi HCTH', 'public'),
        transportAction(action('requestRental', 'self', 'Gửi', 'rentalApproval', {
            formId: 'transportMain',
            requirements: [
                'Chọn người phê duyệt thuê xe và nhập giải trình.'
            ]
        }), 'Gửi phê duyệt', 'rental')
    ],
    rentalApproval: [
        action('approveRental', 'rentalPending', 'Phê duyệt', 'rentalDetails'),
        action('rejectRental', 'rentalPending', 'Từ chối', 'book', {}, true)
    ],
    rentalDetails: [
        action('completeRental', 'rentalApproved', 'Cập nhật', undefined, {
            formId: 'completeRental',
            requirements: [
                'Khai báo tên và biển số xe dịch vụ.'
            ]
        }),
        action('recallRental', 'rentalApproved', 'Thu hồi', 'dispatch', {}, true)
    ]
};
export const phaseNames = {
    ...statuses,
    new: 'Đang lập đơn'
};
export const eligibleActor = (role)=>({
        requester: 'Người đặt của đơn',
        coordinator: 'HCTH được chỉ định trên đơn',
        approver: 'Người phê duyệt được chỉ định',
        handover: 'Người đặt của đơn',
        driver: 'Tài xế đã được phân công'
    })[role];
export const defaultActions = ()=>({
        preferences: {},
        order: {}
    });
export function actionsInOrder(step, settings) {
    const list = stepActions[step];
    const order = settings.order[step] || [];
    return [
        ...list
    ].sort((left, right)=>(order.indexOf(left.id) < 0 ? list.length : order.indexOf(left.id)) - (order.indexOf(right.id) < 0 ? list.length : order.indexOf(right.id)));
}
export function initialPhase(step) {
    return stepActions[step][0].phases[0];
}
export function matchesConditions(conditions, values) {
    return !conditions?.length || conditions.some((group)=>group.every((clause)=>values[clause.fieldId] === clause.value));
}
export function resolveOutcome(action, values) {
    return action.variants?.find((outcome)=>matchesConditions(outcome.when, values)) ?? action.outcome;
}
export const primaryAction = (action)=>![
        'Từ chối',
        'Thu hồi',
        'Hủy'
    ].includes(action.kind) && action.id !== 'selfManaged';
export const actionRole = (action)=>roleLabels[action.role];
export function predecessors(target) {
    const previous = new Set();
    function visit(id) {
        for (const [source, actions] of Object.entries(stepActions)){
            if (source === target || source === id || previous.has(source)) continue;
            if (actions.some((action)=>action.outcome.step === id && !action.outcome.returns)) {
                previous.add(source);
                visit(source);
            }
        }
    }
    visit(target);
    return previous;
}
