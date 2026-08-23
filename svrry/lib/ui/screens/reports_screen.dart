import 'package:flutter/material.dart';
import '../../services/pdf_service.dart';
import '../../services/excel_service.dart';
import 'package:cloud_firestore/cloud_firestore.dart';

class ReportsScreen extends StatelessWidget {
  const ReportsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Reports & Exports')),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          _buildReportCard(
            context,
            'Financial Report',
            'Download Total Donations and Expenses',
            Icons.account_balance,
          ),
          _buildReportCard(
            context,
            'Event Report',
            'Download Festival Programs & Events data',
            Icons.event,
          ),
          _buildReportCard(
            context,
            'Member & Volunteer Report',
            'Download Team directory',
            Icons.groups,
          ),
        ],
      ),
    );
  }

  Widget _buildReportCard(BuildContext context, String title, String subtitle, IconData icon) {
    return Card(
      margin: const EdgeInsets.only(bottom: 16),
      child: ListTile(
        contentPadding: const EdgeInsets.all(16),
        leading: CircleAvatar(
          backgroundColor: const Color(0xFF2A2A2A),
          child: Icon(icon, color: const Color(0xFFFF9933)),
        ),
        title: Text(title, style: const TextStyle(fontWeight: FontWeight.bold)),
        subtitle: Text(subtitle),
        trailing: Wrap(
          spacing: 8,
          children: [
            IconButton(
              icon: const Icon(Icons.picture_as_pdf, color: Colors.redAccent),
              onPressed: () => _generatePDF(context, title),
            ),
            IconButton(
              icon: const Icon(Icons.table_chart, color: Colors.green),
              onPressed: () => _generateExcel(context, title),
            ),
          ],
        ),
      ),
    );
  }

  Future<void> _generatePDF(BuildContext context, String reportType) async {
    try {
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Generating PDF for $reportType...')));
      List<String> headers = ['Item', 'Amount', 'Date'];
      List<List<dynamic>> data = [
        ['Example Data 1', '₹10,000', '2026-08-23'],
        ['Example Data 2', '₹5,000', '2026-08-24'],
      ];
      await PdfService.generateAndOpenReport(title: reportType, headers: headers, data: data);
    } catch (e) {
      if (context.mounted) {
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(e.toString())));
      }
    }
  }

  Future<void> _generateExcel(BuildContext context, String reportType) async {
    try {
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Generating Excel for $reportType...')));
      List<String> headers = ['Item', 'Amount', 'Date'];
      List<List<dynamic>> data = [
        ['Example Data 1', 10000, '2026-08-23'],
        ['Example Data 2', 5000, '2026-08-24'],
      ];
      await ExcelService.exportToExcel(fileName: reportType.replaceAll(' ', '_'), headers: headers, data: data);
    } catch (e) {
      if (context.mounted) {
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(e.toString())));
      }
    }
  }
}
