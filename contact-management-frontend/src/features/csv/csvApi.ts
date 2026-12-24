import { apiClient } from '../../services/apiClient';

export interface CsvRowError {
  rowNumber: number;
  reason: string;
}

export interface CsvImportSummary {
  totalRows: number;
  importedRows: number;
  duplicateRows: number;
  failedRows: number;
  errors: CsvRowError[];
}

export const csvApi = {
  exportCsv: async (): Promise<void> => {
    const response = await apiClient.get('/csv/export', {
      responseType: 'blob',
    });

    const url = window.URL.createObjectURL(new Blob([response.data], { type: 'text/csv;charset=utf-8;' }));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'contacts.csv');
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },

  downloadTemplate: async (): Promise<void> => {
    const response = await apiClient.get('/csv/template', {
      responseType: 'blob',
    });

    const url = window.URL.createObjectURL(new Blob([response.data], { type: 'text/csv;charset=utf-8;' }));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'contacts_template.csv');
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },

  importCsv: async (file: File): Promise<CsvImportSummary> => {
    const formData = new FormData();
    formData.append('file', file);

    const { data } = await apiClient.post<CsvImportSummary>('/csv/import', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return data;
  },
};
