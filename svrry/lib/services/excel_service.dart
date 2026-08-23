import 'dart:io';
import 'package:excel/excel.dart';
import 'package:path_provider/path_provider.dart';
import 'package:open_filex/open_filex.dart';

class ExcelService {
  static Future<void> exportToExcel({
    required String fileName,
    required List<String> headers,
    required List<List<dynamic>> data,
  }) async {
    try {
      var excel = Excel.createExcel();
      Sheet sheetObject = excel['Sheet1'];

      sheetObject.appendRow(headers.map((h) => TextCellValue(h)).toList());

      for (var row in data) {
        sheetObject.appendRow(row.map((cell) => TextCellValue(cell.toString())).toList());
      }

      var fileBytes = excel.save();
      
      final directory = await getApplicationDocumentsDirectory();
      final String path = '\${directory.path}/$fileName.xlsx';
      
      File file = File(path);
      await file.writeAsBytes(fileBytes!, flush: true);
      
      await OpenFilex.open(path);
    } catch (e) {
      throw Exception('Failed to generate Excel: $e');
    }
  }
}
