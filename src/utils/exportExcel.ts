import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';
import { IpercMatrix } from '../types/iperc';
import { buildExcelFilename, generateIpercExcelBase64 } from './excelGenerator';

export interface ExportResult {
  filename: string;
  uri?: string;
  shared: boolean;
}

export async function exportMatrixToExcel(matrix: IpercMatrix): Promise<ExportResult> {
  const filename = buildExcelFilename(matrix);
  const base64 = await generateIpercExcelBase64(matrix);

  if (Platform.OS === 'web') {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const blob = new Blob([bytes], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    return { filename, shared: true };
  }

  const file = new File(Paths.cache, filename);
  if (file.exists) {
    file.delete();
  }
  file.create();
  file.write(base64, { encoding: 'base64' });

  const canShare = await Sharing.isAvailableAsync();
  if (canShare) {
    await Sharing.shareAsync(file.uri, {
      mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      dialogTitle: `Exportar ${filename}`,
      UTI: 'org.openxmlformats.spreadsheetml.sheet',
    });
  }

  return {
    filename,
    uri: file.uri,
    shared: canShare,
  };
}
