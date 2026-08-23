import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../services/auth_service.dart';
import '../../core/models/module_config.dart';
import 'generic_list_screen.dart';
import 'reports_screen.dart';
import 'settings_screen.dart';

class DashboardScreen extends StatelessWidget {
  const DashboardScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('SVRRY Dashboard'),
      ),
      drawer: _buildDrawer(context),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'Overview',
              style: TextStyle(fontSize: 24, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 16),
            GridView.count(
              crossAxisCount: 2,
              shrinkWrap: true,
              physics: const NeverScrollableScrollPhysics(),
              crossAxisSpacing: 16,
              mainAxisSpacing: 16,
              children: [
                _buildStatCard('Total Donations', '₹0', Icons.volunteer_activism),
                _buildStatCard('Total Expenses', '₹0', Icons.receipt_long),
                _buildStatCard('Total Volunteers', '0', Icons.group),
                _buildStatCard('Total Members', '0', Icons.card_membership),
              ],
            ),
            const SizedBox(height: 32),
            const Text(
              'Quick Actions',
              style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 16),
            Wrap(
              spacing: 12,
              runSpacing: 12,
              children: [
                _buildQuickAction(context, 'Add Donation', Icons.add_card, AppModules.donations),
                _buildQuickAction(context, 'Add Expense', Icons.money_off, AppModules.expenses),
                _buildQuickAction(context, 'Add Member', Icons.person_add, AppModules.members),
                _buildQuickAction(context, 'Add Sponsor', Icons.monetization_on, AppModules.sponsors),
              ],
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildDrawer(BuildContext context) {
    return Drawer(
      child: ListView(
        padding: EdgeInsets.zero,
        children: [
          const DrawerHeader(
            decoration: BoxDecoration(color: Color(0xFF1A1A1A)),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Icon(Icons.festival, size: 48, color: Color(0xFFFF9933)),
                SizedBox(height: 16),
                Text('RR_Youth 2026', style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold)),
                Text('rryouth7@rryouth.com'),
              ],
            ),
          ),
          ListTile(
            leading: const Icon(Icons.home),
            title: const Text('Dashboard'),
            onTap: () => Navigator.pop(context),
          ),
          _buildDrawerSection('FESTIVAL'),
          _buildDrawerItem(context, AppModules.aagamanam),
          _buildDrawerItem(context, AppModules.annadanam),
          _buildDrawerItem(context, AppModules.bhajana),
          _buildDrawerItem(context, AppModules.aatalaPotilu),
          _buildDrawerItem(context, AppModules.nimarjanam),
          _buildDrawerItem(context, AppModules.djEvents),
          
          _buildDrawerSection('FINANCE'),
          _buildDrawerItem(context, AppModules.donations),
          _buildDrawerItem(context, AppModules.donors),
          _buildDrawerItem(context, AppModules.expenses),

          _buildDrawerSection('MANAGEMENT'),
          _buildDrawerItem(context, AppModules.volunteers),
          _buildDrawerItem(context, AppModules.members),
          _buildDrawerItem(context, AppModules.sponsors),
          _buildDrawerItem(context, AppModules.previousCelebrations),
          _buildDrawerItem(context, AppModules.albums),

          _buildDrawerSection('OTHER'),
          ListTile(
            leading: const Icon(Icons.analytics),
            title: const Text('Reports'),
            onTap: () {
              Navigator.pop(context);
              Navigator.push(context, MaterialPageRoute(builder: (_) => const ReportsScreen()));
            },
          ),
          ListTile(
            leading: const Icon(Icons.settings),
            title: const Text('Settings'),
            onTap: () {
              Navigator.pop(context);
              Navigator.push(context, MaterialPageRoute(builder: (_) => const SettingsScreen()));
            },
          ),
        ],
      ),
    );
  }

  Widget _buildDrawerSection(String title) {
    return Padding(
      padding: const EdgeInsets.only(left: 16.0, top: 16.0, bottom: 8.0),
      child: Text(title, style: const TextStyle(color: Colors.grey, fontSize: 12, fontWeight: FontWeight.bold)),
    );
  }

  Widget _buildDrawerItem(BuildContext context, ModuleConfig module) {
    return ListTile(
      leading: Icon(module.icon),
      title: Text(module.title),
      onTap: () {
        Navigator.pop(context);
        Navigator.push(
          context,
          MaterialPageRoute(builder: (context) => GenericListScreen(module: module)),
        );
      },
    );
  }

  Widget _buildStatCard(String title, String value, IconData icon) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(icon, size: 32, color: const Color(0xFFFF9933)),
            const SizedBox(height: 8),
            Text(value, style: const TextStyle(fontSize: 24, fontWeight: FontWeight.bold)),
            const SizedBox(height: 4),
            Text(title, textAlign: TextAlign.center, style: const TextStyle(color: Colors.grey)),
          ],
        ),
      ),
    );
  }

  Widget _buildQuickAction(BuildContext context, String label, IconData icon, ModuleConfig module) {
    return ActionChip(
      avatar: Icon(icon, color: const Color(0xFFFF9933), size: 16),
      label: Text(label),
      onPressed: () {
        Navigator.push(
          context,
          MaterialPageRoute(builder: (context) => GenericListScreen(module: module)), // should route to add form ideally
        );
      },
      backgroundColor: const Color(0xFF1E1E1E),
    );
  }
}
