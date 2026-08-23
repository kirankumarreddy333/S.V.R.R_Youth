import 'package:flutter/material.dart';

class SettingsScreen extends StatelessWidget {
  const SettingsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Settings')),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          const ListTile(
            leading: Icon(Icons.business),
            title: Text('Organization'),
            subtitle: Text('RR_Youth'),
          ),
          const ListTile(
            leading: Icon(Icons.email),
            title: Text('Admin Email'),
            subtitle: Text('rryouth7@rryouth.com'),
          ),
          const Divider(),
          ListTile(
            leading: const Icon(Icons.info),
            title: const Text('About SVRRY'),
            subtitle: const Text('Ganesh Chaturthi 2026 - Ramanapalli'),
            onTap: () {},
          ),
        ],
      ),
    );
  }
}
