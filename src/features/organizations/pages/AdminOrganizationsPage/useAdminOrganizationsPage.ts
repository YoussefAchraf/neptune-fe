/**
 * LAYER    features/<name>/pages/<Thing>Page/use<Thing>Page.ts  (BEHAVIOR)
 * ROLE     State of /admin/organizations: the create form (slug suggested from the name until edited, regions
 *          parsed from "FR-64, ES-*") and the organization whose regions are being edited.
 */
import { useState } from 'react';
import type { IOrganizationSummary, IRegion, Plan } from '../../api/organizationsApi';
import { useAdminOrganizations, useCreateOrganization, useSetRegions } from '../../hooks/useOrganizations';
import { parseRegions, regionsToText } from '../../hooks/useRegionLabel';

export function slugify(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 50);
}

export interface IAdminOrganizationsPage {
  list: ReturnType<typeof useAdminOrganizations>;
  create: ReturnType<typeof useCreateOrganization>;
  setRegions: ReturnType<typeof useSetRegions>;
  name: string;
  setName: (value: string) => void;
  slug: string;
  setSlug: (value: string) => void;
  plan: Plan;
  setPlan: (value: Plan) => void;
  regionsText: string;
  setRegionsText: (value: string) => void;
  regions: IRegion[] | null;
  reset: () => void;
  editing: IOrganizationSummary | null;
  startEditing: (organization: IOrganizationSummary) => void;
  stopEditing: () => void;
  editText: string;
  setEditText: (value: string) => void;
  editRegions: IRegion[] | null;
}

export function useAdminOrganizationsPage(): IAdminOrganizationsPage {
  const list = useAdminOrganizations();
  const create = useCreateOrganization();
  const setRegions = useSetRegions();
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [slugEdited, setSlugEdited] = useState(false);
  const [plan, setPlan] = useState<Plan>('ngo_free');
  const [regionsText, setRegionsText] = useState('');
  const [editing, setEditing] = useState<IOrganizationSummary | null>(null);
  const [editText, setEditText] = useState('');

  return {
    list,
    create,
    setRegions,
    name,
    setName: (value: string) => {
      setName(value);
      if (!slugEdited) setSlug(slugify(value));
    },
    slug,
    setSlug: (value: string) => {
      setSlugEdited(true);
      setSlug(value);
    },
    plan,
    setPlan,
    regionsText,
    setRegionsText,
    regions: parseRegions(regionsText),
    reset: () => {
      setName('');
      setSlug('');
      setSlugEdited(false);
      setRegionsText('');
    },
    editing,
    startEditing: (organization: IOrganizationSummary) => {
      setEditing(organization);
      setEditText(regionsToText(organization.regions));
    },
    stopEditing: () => setEditing(null),
    editText,
    setEditText,
    editRegions: parseRegions(editText),
  };
}
