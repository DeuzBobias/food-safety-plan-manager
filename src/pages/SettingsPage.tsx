import { Save } from "lucide-react";
import { useState } from "react";
import { Button, Card, FormLabel, inputClass } from "../components/Primitives";
import { useAppData } from "../context/AppDataContext";
import type { CompanySettings } from "../types";

export function SettingsPage() {
  const { state, updateCompanySettings, resetDemoData } = useAppData();
  const [settings, setSettings] = useState<CompanySettings>(state.companySettings);
  const [productLines, setProductLines] = useState(settings.productLines.join(", "));

  function setValue<K extends keyof CompanySettings>(key: K, value: CompanySettings[K]) {
    setSettings((current) => ({ ...current, [key]: value }));
  }

  function save() {
    updateCompanySettings({
      ...settings,
      productLines: productLines
        .split(",")
        .map((line) => line.trim())
        .filter(Boolean)
    });
  }

  return (
    <div className="space-y-5">
      <Card className="p-5">
        <h3 className="text-lg font-bold text-ink">Company Profile</h3>
        <div className="mt-5 grid gap-4 lg:grid-cols-2">
          <FormLabel label="Company name">
            <input value={settings.companyName} onChange={(event) => setValue("companyName", event.target.value)} className={inputClass} />
          </FormLabel>
          <FormLabel label="Business name">
            <input value={settings.businessName} onChange={(event) => setValue("businessName", event.target.value)} className={inputClass} />
          </FormLabel>
          <FormLabel label="Address">
            <textarea value={settings.address} onChange={(event) => setValue("address", event.target.value)} className={inputClass} rows={3} />
          </FormLabel>
          <FormLabel label="TIN">
            <input value={settings.tin} onChange={(event) => setValue("tin", event.target.value)} className={inputClass} />
          </FormLabel>
          <FormLabel label="Logo URL, optional">
            <input value={settings.logoUrl || ""} onChange={(event) => setValue("logoUrl", event.target.value)} className={inputClass} />
          </FormLabel>
          <FormLabel label="Document code prefix">
            <input value={settings.documentCodePrefix} onChange={(event) => setValue("documentCodePrefix", event.target.value)} className={inputClass} />
          </FormLabel>
        </div>
      </Card>

      <Card className="p-5">
        <h3 className="text-lg font-bold text-ink">Document Defaults</h3>
        <div className="mt-5 grid gap-4 lg:grid-cols-2">
          <FormLabel label="Default prepared by">
            <input value={settings.defaultPreparedBy} onChange={(event) => setValue("defaultPreparedBy", event.target.value)} className={inputClass} />
          </FormLabel>
          <FormLabel label="Default reviewed by">
            <input value={settings.defaultReviewedBy} onChange={(event) => setValue("defaultReviewedBy", event.target.value)} className={inputClass} />
          </FormLabel>
          <FormLabel label="Default approved by">
            <input value={settings.defaultApprovedBy} onChange={(event) => setValue("defaultApprovedBy", event.target.value)} className={inputClass} />
          </FormLabel>
          <FormLabel label="Product lines">
            <input value={productLines} onChange={(event) => setProductLines(event.target.value)} className={inputClass} />
          </FormLabel>
        </div>
      </Card>

      <div className="flex flex-wrap justify-end gap-2">
        <Button type="button" variant="secondary" onClick={resetDemoData}>
          Reset Demo Data
        </Button>
        <Button type="button" onClick={save}>
          <Save size={16} />
          Save Settings
        </Button>
      </div>
    </div>
  );
}
