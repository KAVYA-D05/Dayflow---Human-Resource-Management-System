import React, { useState, useMemo } from 'react';
import {
  DollarSign,
  CheckCircle2,
  Clock,
  Download,
  Calendar,
  CreditCard,
  ShieldCheck,
  TrendingUp,
  AlertCircle,
  FileText,
  Building,
  User,
} from 'lucide-react';
import { Employee, Attendance, LeaveRequest } from '../types';

type PayrollViewProps = {
  employees: Employee[];
  attendance: Attendance[];
  leaveRequests: LeaveRequest[];
  isHrAdmin: boolean;
  currentEmployee: Employee | null;
  onTriggerToast: (msg: string) => void;
};

// Base salary per role tier
const SALARY_MAP: Record<string, { monthly: number; hourly: number }> = {
  'Senior UI Designer': { monthly: 8500, hourly: 53.12 },
  'HR Director': { monthly: 9800, hourly: 61.25 },
  'Engineering Lead': { monthly: 10500, hourly: 65.62 },
  'Product Designer': { monthly: 7800, hourly: 48.75 },
  'Frontend Developer': { monthly: 8200, hourly: 51.25 },
  'Product Manager': { monthly: 9200, hourly: 57.50 },
  'UX Researcher': { monthly: 7600, hourly: 47.50 },
  'DevOps Engineer': { monthly: 8900, hourly: 55.62 },
  'Marketing Lead': { monthly: 8400, hourly: 52.50 },
  'QA Automation Engineer': { monthly: 7400, hourly: 46.25 },
};

export const PayrollView: React.FC<PayrollViewProps> = ({
  employees,
  attendance,
  leaveRequests,
  isHrAdmin,
  currentEmployee,
  onTriggerToast,
}) => {
  const [running, setRunning] = useState(false);
  const [filterDept, setFilterDept] = useState('All');
  const [selectedPaystub, setSelectedPaystub] = useState<string | null>(null);

  // Dynamic calculation per employee based on real attendance & leave
  const payrollData = useMemo(() => {
    return employees.map((emp) => {
      const roleSalary = SALARY_MAP[emp.role] || { monthly: 7500, hourly: 46.88 };
      const empAttendance = attendance.filter((a) => a.employee_id === emp.id);
      const empLeaves = leaveRequests.filter((r) => r.employee_id === emp.id);

      // Total hours logged
      const loggedHours = empAttendance.reduce((acc, a) => acc + (a.hours || 8.0), 0);
      const expectedHours = 160; // Standard monthly 160h

      // Approved leaves
      const approvedLeaves = empLeaves.filter((l) => l.status === 'Approved');
      const pendingLeaves = empLeaves.filter((l) => l.status === 'Pending');

      // Paid vs unpaid leaves
      const paidLeaveDays = approvedLeaves.filter((l) => l.leave_type.includes('PTO') || l.leave_type.includes('Medical')).length * 3;
      const unpaidLeaveDays = approvedLeaves.filter((l) => l.leave_type.includes('Unpaid') || l.leave_type.includes('Casual')).length * 1;

      // Base pay calculation
      const basePay = roleSalary.monthly;
      const hourlyRate = roleSalary.hourly;

      // Overtime calculation
      const overtimeHours = Math.max(0, loggedHours - (expectedHours * (1 - (paidLeaveDays / 20))));
      const overtimePay = overtimeHours * (hourlyRate * 1.5);

      // Unpaid leave deduction
      const dailyRate = basePay / 20;
      const unpaidDeductions = unpaidLeaveDays * dailyRate;

      // Tax withholdings & benefits
      const grossEarnings = Math.max(0, basePay + overtimePay - unpaidDeductions);
      const federalTax = grossEarnings * 0.12;
      const stateTax = grossEarnings * 0.05;
      const socialSecurity = grossEarnings * 0.062;
      const healthInsurance = 250;
      const totalDeductions = federalTax + stateTax + socialSecurity + healthInsurance;
      const netPay = Math.max(0, grossEarnings - totalDeductions);

      return {
        employee: emp,
        baseSalary: basePay,
        hourlyRate,
        loggedHours,
        expectedHours,
        paidLeaveDays,
        unpaidLeaveDays,
        unpaidDeductions,
        overtimeHours,
        overtimePay,
        grossEarnings,
        totalDeductions,
        netPay,
        status: emp.status === 'Active' ? 'Eligible' : 'On Leave Adjust',
        directDeposit: 'Verified (ACH)',
      };
    });
  }, [employees, attendance, leaveRequests]);

  // Current active employee's live payroll record
  const myPayroll = useMemo(() => {
    const targetId = currentEmployee?.id || employees[0]?.id;
    return payrollData.find((p) => p.employee.id === targetId) || payrollData[0];
  }, [payrollData, currentEmployee, employees]);

  // Historical paystubs
  const pastPaystubs = useMemo(() => {
    const baseNet = myPayroll ? myPayroll.netPay : 6850;
    return [
      {
        id: 'stub-2026-07',
        period: 'Jul 01, 2026 – Jul 31, 2026',
        payDate: 'Jul 31, 2026',
        gross: (myPayroll?.grossEarnings || 8500).toFixed(2),
        deductions: (myPayroll?.totalDeductions || 1650).toFixed(2),
        net: (baseNet).toFixed(2),
        status: 'Paid',
        method: 'Direct Deposit (ACH ••4819)',
      },
      {
        id: 'stub-2026-06',
        period: 'Jun 01, 2026 – Jun 30, 2026',
        payDate: 'Jun 30, 2026',
        gross: (myPayroll?.grossEarnings || 8500).toFixed(2),
        deductions: (myPayroll?.totalDeductions || 1650).toFixed(2),
        net: (baseNet).toFixed(2),
        status: 'Paid',
        method: 'Direct Deposit (ACH ••4819)',
      },
      {
        id: 'stub-2026-05',
        period: 'May 01, 2026 – May 31, 2026',
        payDate: 'May 31, 2026',
        gross: ((myPayroll?.grossEarnings || 8500) + 120).toFixed(2),
        deductions: ((myPayroll?.totalDeductions || 1650) + 24).toFixed(2),
        net: (baseNet + 96).toFixed(2),
        status: 'Paid',
        method: 'Direct Deposit (ACH ••4819)',
      },
    ];
  }, [myPayroll]);

  // Total company payout
  const totalCompanyPayout = useMemo(() => {
    return payrollData.reduce((acc, p) => acc + p.netPay, 0);
  }, [payrollData]);

  const handleRunPayroll = () => {
    setRunning(true);
    setTimeout(() => {
      setRunning(false);
      onTriggerToast(`Payroll cycle executed: $${totalCompanyPayout.toLocaleString('en-US', { minimumFractionDigits: 2 })} disbursed to ${employees.length} team members.`);
    }, 1200);
  };

  const filteredPayrollData = filterDept === 'All'
    ? payrollData
    : payrollData.filter((p) => p.employee.department === filterDept);

  return (
    <div className="view-container animate-fade-in">
      {/* Top Heading */}
      <div className="view-heading-bar">
        <div>
          <p className="eyebrow">
            {isHrAdmin ? 'Compensation & Disbursements' : 'My Compensation & Earnings'}
          </p>
          <h1 className="view-title">
            {isHrAdmin ? 'Workforce Payroll Management' : 'My Pay & Compensation Hub'}
          </h1>
          <p className="hero-subtitle">
            {isHrAdmin
              ? 'Real-time salary calculation dynamically linked to employee attendance hours and leave status.'
              : 'View your live pay eligibility calculated directly from your shift attendance and approved leaves.'}
          </p>
        </div>

        {isHrAdmin ? (
          <button
            className="primary-button"
            onClick={handleRunPayroll}
            disabled={running}
          >
            <DollarSign size={16} />
            <span>{running ? 'Processing ACH Payouts…' : 'Disburse Payroll'}</span>
          </button>
        ) : (
          <button
            className="secondary-button"
            onClick={() => onTriggerToast('Downloading August 2026 estimated pay summary PDF…')}
          >
            <Download size={15} />
            <span>Download Pay Summary</span>
          </button>
        )}
      </div>

      {/* KPI Cards Strip */}
      <div className="stat-grid mb-6">
        <div className="stat-card">
          <div className="stat-icon-wrapper emerald">
            <DollarSign size={22} />
          </div>
          <div className="stat-data">
            <span className="stat-label">
              {isHrAdmin ? 'Total Cycle Payout' : 'Current Pay Eligible'}
            </span>
            <strong className="stat-number text-2xl text-emerald-900 font-mono">
              ${isHrAdmin ? totalCompanyPayout.toLocaleString('en-US', { minimumFractionDigits: 2 }) : myPayroll.netPay.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </strong>
            <span className="stat-trend positive">
              <CheckCircle2 size={12} /> Auto-calculated from live shifts
            </span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-wrapper teal">
            <Clock size={22} />
          </div>
          <div className="stat-data">
            <span className="stat-label">
              {isHrAdmin ? 'Total Logged Shift Hours' : 'My Active Hours This Cycle'}
            </span>
            <strong className="stat-number font-mono text-2xl text-teal-900">
              {isHrAdmin
                ? `${payrollData.reduce((acc, p) => acc + p.loggedHours, 0).toFixed(1)}h`
                : `${myPayroll.loggedHours.toFixed(1)}h / 160h`}
            </strong>
            <span className="stat-trend positive">
              <TrendingUp size={12} /> Real-time punch clock sync
            </span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-wrapper indigo">
            <Calendar size={22} />
          </div>
          <div className="stat-data">
            <span className="stat-label">Next Pay Disbursement</span>
            <strong className="stat-number text-2xl text-slate-800">August 30, 2026</strong>
            <span className="stat-trend neutral">
              8 business days remaining · Bi-weekly
            </span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-wrapper amber">
            <CreditCard size={22} />
          </div>
          <div className="stat-data">
            <span className="stat-label">Disbursement Method</span>
            <strong className="stat-number text-lg text-slate-800">Direct Deposit (ACH)</strong>
            <span className="stat-trend positive">
              <ShieldCheck size={12} /> Bank routing verified
            </span>
          </div>
        </div>
      </div>

      {/* =========================================================================
          EMPLOYEE VIEW: Live Compensation Breakdown & Pay History
          ========================================================================= */}
      {!isHrAdmin && (
        <div className="space-y-6">
          {/* Current Eligible Pay Breakdown Card */}
          <div className="panel p-6 bg-white border border-slate-200 rounded-xl shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-3">
              <div>
                <span className="text-xs font-bold text-teal-700 tracking-wider uppercase">Active Pay Cycle</span>
                <h2 className="text-lg font-bold text-slate-900 mt-0.5">August 2026 Earnings & Deductions Breakdown</h2>
                <p className="text-xs text-slate-500">
                  Dynamic calculations reflecting your real-time check-in timestamps, overtime, and approved leaves.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 bg-emerald-50 text-emerald-700 font-bold text-xs rounded-full border border-emerald-200 flex items-center gap-1.5">
                  <CheckCircle2 size={13} /> {myPayroll.status}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 my-5">
              {/* Earnings column */}
              <div className="p-4 rounded-lg bg-slate-50 border border-slate-100">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-3">Gross Earnings</span>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-600">Base Monthly Rate</span>
                    <span className="font-semibold text-slate-800">${myPayroll.baseSalary.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Hourly Rate</span>
                    <span className="font-semibold text-slate-800">${myPayroll.hourlyRate.toFixed(2)}/hr</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Paid Leave Credit ({myPayroll.paidLeaveDays}d PTO)</span>
                    <span className="font-semibold text-emerald-700">+$0.00 (Covered)</span>
                  </div>
                  {myPayroll.overtimePay > 0 && (
                    <div className="flex justify-between">
                      <span className="text-slate-600">Overtime ({myPayroll.overtimeHours.toFixed(1)}h @ 1.5x)</span>
                      <span className="font-semibold text-emerald-700">+${myPayroll.overtimePay.toFixed(2)}</span>
                    </div>
                  )}
                  {myPayroll.unpaidDeductions > 0 && (
                    <div className="flex justify-between">
                      <span className="text-rose-600">Unpaid Absence ({myPayroll.unpaidLeaveDays}d)</span>
                      <span className="font-semibold text-rose-600">-${myPayroll.unpaidDeductions.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="pt-2 border-t border-slate-200 flex justify-between font-bold text-slate-900">
                    <span>Total Gross</span>
                    <span>${myPayroll.grossEarnings.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {/* Deductions column */}
              <div className="p-4 rounded-lg bg-slate-50 border border-slate-100">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-3">Taxes & Deductions</span>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-600">Federal Withholding (12%)</span>
                    <span className="font-semibold text-slate-800">-${(myPayroll.grossEarnings * 0.12).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">State Income Tax (5%)</span>
                    <span className="font-semibold text-slate-800">-${(myPayroll.grossEarnings * 0.05).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Social Security & Medicare</span>
                    <span className="font-semibold text-slate-800">-${(myPayroll.grossEarnings * 0.062).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Health & Dental Insurance</span>
                    <span className="font-semibold text-slate-800">-$250.00</span>
                  </div>
                  <div className="pt-2 border-t border-slate-200 flex justify-between font-bold text-rose-700">
                    <span>Total Deductions</span>
                    <span>-${myPayroll.totalDeductions.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {/* Net Take-Home Pay */}
              <div className="p-4 rounded-lg bg-emerald-50/70 border border-emerald-200 flex flex-col justify-between">
                <div>
                  <span className="text-xs font-bold text-emerald-800 uppercase tracking-wider block mb-1">Estimated Net Payout</span>
                  <p className="text-xs text-emerald-700">Will disburse directly to your ACH account on Aug 30.</p>
                  <strong className="text-3xl font-extrabold text-emerald-900 font-mono block mt-3">
                    ${myPayroll.netPay.toFixed(2)}
                  </strong>
                </div>
                <div className="pt-3 border-t border-emerald-200/80 text-[11px] text-emerald-800 flex items-center justify-between">
                  <span>Routing: ••••4819</span>
                  <span className="font-bold">ACH Direct Deposit</span>
                </div>
              </div>
            </div>
          </div>

          {/* Pay History & Past Paystubs Table */}
          <div className="panel p-6 bg-white border border-slate-200 rounded-xl shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Pay History & Historical Paystubs</h2>
                <p className="text-xs text-slate-500">Access and download verified statements from past pay cycles.</p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-bold">
                    <th className="py-3 px-4">Pay Period</th>
                    <th className="py-3 px-4">Pay Date</th>
                    <th className="py-3 px-4">Gross Pay</th>
                    <th className="py-3 px-4">Deductions</th>
                    <th className="py-3 px-4">Net Amount</th>
                    <th className="py-3 px-4">Disbursement Method</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {pastPaystubs.map((stub) => (
                    <tr key={stub.id} className="hover:bg-slate-50/70 transition">
                      <td className="py-3.5 px-4 font-semibold text-slate-900">{stub.period}</td>
                      <td className="py-3.5 px-4 text-slate-600">{stub.payDate}</td>
                      <td className="py-3.5 px-4 font-mono text-slate-800">${stub.gross}</td>
                      <td className="py-3.5 px-4 font-mono text-rose-600">-${stub.deductions}</td>
                      <td className="py-3.5 px-4 font-mono font-bold text-emerald-800 text-sm">${stub.net}</td>
                      <td className="py-3.5 px-4 text-slate-600">{stub.method}</td>
                      <td className="py-3.5 px-4">
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800">
                          {stub.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          className="px-2.5 py-1 text-teal-800 bg-teal-50 hover:bg-teal-100 border border-teal-200 rounded font-semibold text-[11px] transition inline-flex items-center gap-1"
                          onClick={() => onTriggerToast(`Downloaded PDF paystub for ${stub.period}`)}
                        >
                          <Download size={12} /> Paystub PDF
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          HR ADMIN VIEW: Complete Workforce Compensation & Leave Mapping Grid
          ========================================================================= */}
      {isHrAdmin && (
        <div className="panel p-6 bg-white border border-slate-200 rounded-xl shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Workforce Payroll Roster (10 Team Members)</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Dynamic calculations linked directly to shift attendance records and approved time-off.
              </p>
            </div>

            {/* Department Filter */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-500">Department:</span>
              <select
                className="text-xs px-3 py-1.5 border border-slate-300 rounded-lg bg-white text-slate-700 outline-none focus:border-teal-700"
                value={filterDept}
                onChange={(e) => setFilterDept(e.target.value)}
              >
                <option value="All">All Departments</option>
                <option value="Design">Design</option>
                <option value="Engineering">Engineering</option>
                <option value="People">People</option>
                <option value="Product">Product</option>
                <option value="Marketing">Marketing</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto mt-4">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-bold">
                  <th className="py-3 px-4">Employee</th>
                  <th className="py-3 px-4">Department & Role</th>
                  <th className="py-3 px-4">Base Rate</th>
                  <th className="py-3 px-4">Logged Shift Hours</th>
                  <th className="py-3 px-4">Leave Impact</th>
                  <th className="py-3 px-4">Gross Pay</th>
                  <th className="py-3 px-4">Deductions</th>
                  <th className="py-3 px-4">Net Payout</th>
                  <th className="py-3 px-4">Disbursement Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {filteredPayrollData.map((row) => (
                  <tr key={row.employee.id} className="hover:bg-slate-50/70 transition">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2.5">
                        <div
                          className="w-7 h-7 rounded-full text-white text-[11px] font-bold grid place-items-center flex-shrink-0"
                          style={{ backgroundColor: row.employee.avatar_color }}
                        >
                          {row.employee.name.split(' ').map((n) => n[0]).join('')}
                        </div>
                        <div>
                          <strong className="text-slate-900 font-semibold block">{row.employee.name}</strong>
                          <span className="text-[11px] text-slate-400">{row.employee.email}</span>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-semibold text-slate-800 block">{row.employee.role}</span>
                      <span className="text-[11px] text-slate-500">{row.employee.department}</span>
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-800">
                      ${row.baseSalary.toLocaleString()}/mo
                    </td>
                    <td className="py-3 px-4">
                      <strong className="font-mono text-slate-900">{row.loggedHours.toFixed(1)}h</strong>
                      <span className="text-[10px] text-slate-400 block">/ 160h expected</span>
                    </td>
                    <td className="py-3 px-4">
                      {row.paidLeaveDays > 0 && (
                        <span className="inline-block px-1.5 py-0.5 rounded bg-teal-50 text-teal-700 font-medium text-[10px] mr-1">
                          {row.paidLeaveDays}d PTO Paid
                        </span>
                      )}
                      {row.unpaidLeaveDays > 0 && (
                        <span className="inline-block px-1.5 py-0.5 rounded bg-rose-50 text-rose-700 font-medium text-[10px]">
                          -{row.unpaidLeaveDays}d Unpaid
                        </span>
                      )}
                      {row.paidLeaveDays === 0 && row.unpaidLeaveDays === 0 && (
                        <span className="text-slate-400 text-[11px]">100% Present</span>
                      )}
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-800">
                      ${row.grossEarnings.toFixed(2)}
                    </td>
                    <td className="py-3 px-4 font-mono text-rose-600">
                      -${row.totalDeductions.toFixed(2)}
                    </td>
                    <td className="py-3 px-4 font-mono font-bold text-emerald-800 text-sm">
                      ${row.netPay.toFixed(2)}
                    </td>
                    <td className="py-3 px-4">
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                        <CheckCircle2 size={11} /> {row.directDeposit}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        className="px-2.5 py-1 text-teal-800 bg-teal-50 hover:bg-teal-100 border border-teal-200 rounded font-semibold text-[11px] transition"
                        onClick={() => onTriggerToast(`Generated detailed compensation report for ${row.employee.name}`)}
                      >
                        Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
