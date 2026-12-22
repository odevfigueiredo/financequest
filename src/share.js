import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
export async function share(csv) {
  if (!(await Sharing.isAvailableAsync())) throw Error();
  const file = new File(Paths.cache, 'financequest.csv');
  try {
    file.create({ overwrite: true });
    file.write('\uFEFF' + csv);
    await Sharing.shareAsync(file.uri, {
      mimeType: 'text/csv',
      UTI: 'public.comma-separated-values-text',
      dialogTitle: 'Exportar histórico',
    });
  } finally {
    if (file.exists) file.delete();
  }
}
