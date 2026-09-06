import { UserRole } from './types';

export interface OfficerProfile {
  id: UserRole;
  roleCode: string;
  name: string;
  designation: string;
  concurrenceRole: string;
  department: string;
  deptCode: string;
  defaultPassword: string;
  acceptedPasswords: string[];
  avatarBg: string;
}

export const AUTHORIZED_OFFICERS: OfficerProfile[] = [
  {
    id: 'DEN',
    roleCode: 'DEN',
    name: 'R. K. Sharma',
    designation: 'Divisional Engineer (Lines / Civil)',
    concurrenceRole: 'Track engineering concurrence.',
    department: 'Track Management System',
    deptCode: 'TMS',
    defaultPassword: 'den',
    acceptedPasswords: ['den', 'den123', 'rail2026', 'password', '123456'],
    avatarBg: 'bg-blue-600',
  },
  {
    id: 'Sr.DEE',
    roleCode: 'Sr. DEE',
    name: 'A. K. Verma',
    designation: 'Senior Divisional Electrical Engineer',
    concurrenceRole: 'Traction OHE power isolation permit.',
    department: 'Traction Distribution Management',
    deptCode: 'TDMS',
    defaultPassword: 'dee',
    acceptedPasswords: ['dee', 'dee123', 'srdee', 'rail2026', 'password', '123456'],
    avatarBg: 'bg-amber-600',
  },
  {
    id: 'Sr.DSTE',
    roleCode: 'Sr. DSTE',
    name: 'P. N. Deshmukh',
    designation: 'Senior Divisional Signal & Telecom Engineer',
    concurrenceRole: 'Signal disconnection memo.',
    department: 'Signal & Telecom Management',
    deptCode: 'SMMS',
    defaultPassword: 'dste',
    acceptedPasswords: ['dste', 'dste123', 'srdste', 'rail2026', 'password', '123456'],
    avatarBg: 'bg-emerald-600',
  },
  {
    id: 'Sr.DOM',
    roleCode: 'Sr. DOM',
    name: 'S. K. Mehta',
    designation: 'Senior Divisional Operations Manager',
    concurrenceRole: 'Traffic window grant.',
    department: 'Control Office Application',
    deptCode: 'COA',
    defaultPassword: 'dom',
    acceptedPasswords: ['dom', 'dom123', 'srdom', 'rail2026', 'password', '123456'],
    avatarBg: 'bg-indigo-600',
  },
  {
    id: 'DRM',
    roleCode: 'DRM',
    name: 'V. K. Aggarwal',
    designation: 'Divisional Railway Manager',
    concurrenceRole: 'Chief divisional sanction.',
    department: 'Executive Headquarters, CR Mumbai',
    deptCode: 'CR-BB',
    defaultPassword: 'drm',
    acceptedPasswords: ['drm', 'drm123', 'rail2026', 'password', '123456'],
    avatarBg: 'bg-red-600',
  },
];

const AUTH_STORAGE_KEY = 'railway_active_officer';

export const authService = {
  getAuthorizedOfficers: (): OfficerProfile[] => AUTHORIZED_OFFICERS,

  getOfficerByRole: (role: UserRole): OfficerProfile => {
    return AUTHORIZED_OFFICERS.find((o) => o.id === role) || AUTHORIZED_OFFICERS[0];
  },

  getCurrentOfficer: (): OfficerProfile | null => {
    try {
      const stored = localStorage.getItem(AUTH_STORAGE_KEY);
      if (stored) {
        const found = AUTHORIZED_OFFICERS.find((o) => o.id === stored);
        if (found) return found;
      }
    } catch {
      // ignore
    }
    // Default to DEN for seamless initialization
    return AUTHORIZED_OFFICERS[0];
  },

  signIn: (role: UserRole, passwordInput: string): { success: boolean; officer?: OfficerProfile; error?: string } => {
    const officer = AUTHORIZED_OFFICERS.find((o) => o.id === role);
    if (!officer) {
      return { success: false, error: 'Unauthorized officer designation.' };
    }

    const trimmedPassword = passwordInput.trim().toLowerCase();
    const isValid =
      officer.acceptedPasswords.includes(trimmedPassword) ||
      trimmedPassword === officer.defaultPassword.toLowerCase();

    if (!isValid) {
      return {
        success: false,
        error: `Incorrect password for ${officer.roleCode}. Try '${officer.defaultPassword}' or 'rail2026'.`,
      };
    }

    try {
      localStorage.setItem(AUTH_STORAGE_KEY, officer.id);
    } catch {
      // ignore
    }

    return { success: true, officer };
  },

  signOut: (): void => {
    try {
      localStorage.removeItem(AUTH_STORAGE_KEY);
    } catch {
      // ignore
    }
  },
};
