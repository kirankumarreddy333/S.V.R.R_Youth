import 'package:flutter/material.dart';

enum FieldType { text, number, date, dropdown, image, longText }

class FormFieldConfig {
  final String key;
  final String label;
  final FieldType type;
  final List<String>? options;
  final bool isRequired;

  const FormFieldConfig({
    required this.key,
    required this.label,
    this.type = FieldType.text,
    this.options,
    this.isRequired = false,
  });
}

class ModuleConfig {
  final String title;
  final String collectionName;
  final IconData icon;
  final List<FormFieldConfig> fields;

  const ModuleConfig({
    required this.title,
    required this.collectionName,
    required this.icon,
    required this.fields,
  });
}

class AppModules {
  static const donations = ModuleConfig(
    title: 'Donations',
    collectionName: 'donations',
    icon: Icons.volunteer_activism,
    fields: [
      FormFieldConfig(key: 'donorName', label: 'Donor Name', isRequired: true),
      FormFieldConfig(key: 'mobile', label: 'Mobile Number', type: FieldType.number),
      FormFieldConfig(key: 'amount', label: 'Amount', type: FieldType.number, isRequired: true),
      FormFieldConfig(
        key: 'paymentMode', 
        label: 'Payment Mode', 
        type: FieldType.dropdown, 
        options: ['Cash', 'UPI', 'Bank Transfer', 'Other']
      ),
      FormFieldConfig(key: 'date', label: 'Date', type: FieldType.date),
      FormFieldConfig(key: 'purpose', label: 'Purpose'),
    ],
  );

  static const expenses = ModuleConfig(
    title: 'Expenses',
    collectionName: 'expenses',
    icon: Icons.receipt_long,
    fields: [
      FormFieldConfig(key: 'title', label: 'Expense Title', isRequired: true),
      FormFieldConfig(
        key: 'category', 
        label: 'Category', 
        type: FieldType.dropdown, 
        options: ['Decoration', 'Food', 'Sound/DJ', 'Transport', 'Pooja', 'Prizes', 'Printing', 'Electricity', 'Other']
      ),
      FormFieldConfig(key: 'amount', label: 'Amount', type: FieldType.number, isRequired: true),
      FormFieldConfig(key: 'date', label: 'Date', type: FieldType.date),
      FormFieldConfig(key: 'paidBy', label: 'Paid By'),
      FormFieldConfig(key: 'receiptImage', label: 'Receipt Image', type: FieldType.image),
    ],
  );

  static const donors = ModuleConfig(
    title: 'Donors',
    collectionName: 'donors',
    icon: Icons.person,
    fields: [
      FormFieldConfig(key: 'name', label: 'Name', isRequired: true),
      FormFieldConfig(key: 'mobile', label: 'Mobile Number', type: FieldType.number),
      FormFieldConfig(key: 'email', label: 'Email'),
      FormFieldConfig(key: 'address', label: 'Address', type: FieldType.longText),
    ],
  );

  static const volunteers = ModuleConfig(
    title: 'Volunteers',
    collectionName: 'volunteers',
    icon: Icons.group,
    fields: [
      FormFieldConfig(key: 'name', label: 'Name', isRequired: true),
      FormFieldConfig(key: 'mobile', label: 'Mobile Number', type: FieldType.number),
      FormFieldConfig(key: 'role', label: 'Role'),
      FormFieldConfig(key: 'photo', label: 'Photo', type: FieldType.image),
    ],
  );
  
  static const members = ModuleConfig(
    title: 'Members',
    collectionName: 'members',
    icon: Icons.card_membership,
    fields: [
      FormFieldConfig(key: 'name', label: 'Name', isRequired: true),
      FormFieldConfig(key: 'mobile', label: 'Mobile Number', type: FieldType.number),
      FormFieldConfig(key: 'role', label: 'Role'),
      FormFieldConfig(key: 'status', label: 'Status', type: FieldType.dropdown, options: ['Active', 'Inactive']),
      FormFieldConfig(key: 'photo', label: 'Photo', type: FieldType.image),
    ],
  );

  static const sponsors = ModuleConfig(
    title: 'Sponsors',
    collectionName: 'sponsors',
    icon: Icons.monetization_on,
    fields: [
      FormFieldConfig(key: 'name', label: 'Sponsor Name', isRequired: true),
      FormFieldConfig(key: 'contactPerson', label: 'Contact Person'),
      FormFieldConfig(key: 'amount', label: 'Sponsorship Amount', type: FieldType.number),
      FormFieldConfig(key: 'logo', label: 'Logo', type: FieldType.image),
    ],
  );

  static const aagamanam = ModuleConfig(
    title: 'Aagamanam',
    collectionName: 'aagamanam',
    icon: Icons.event,
    fields: [
      FormFieldConfig(key: 'eventName', label: 'Event Name', isRequired: true),
      FormFieldConfig(key: 'date', label: 'Date', type: FieldType.date),
      FormFieldConfig(key: 'location', label: 'Location'),
      FormFieldConfig(key: 'image', label: 'Image', type: FieldType.image),
    ],
  );

  static const annadanam = ModuleConfig(
    title: 'Annadanam',
    collectionName: 'annadanam',
    icon: Icons.restaurant,
    fields: [
      FormFieldConfig(key: 'programName', label: 'Program Name', isRequired: true),
      FormFieldConfig(key: 'date', label: 'Date', type: FieldType.date),
      FormFieldConfig(key: 'menu', label: 'Menu Details', type: FieldType.longText),
      FormFieldConfig(key: 'estimatedPeople', label: 'Estimated People', type: FieldType.number),
    ],
  );

  static const bhajana = ModuleConfig(
    title: 'Bhajana',
    collectionName: 'bhajana',
    icon: Icons.music_note,
    fields: [
      FormFieldConfig(key: 'programName', label: 'Program Name', isRequired: true),
      FormFieldConfig(key: 'date', label: 'Date', type: FieldType.date),
      FormFieldConfig(key: 'teamName', label: 'Team/Group Name'),
    ],
  );

  static const aatalaPotilu = ModuleConfig(
    title: 'Aatala Potilu',
    collectionName: 'aatala_potilu',
    icon: Icons.sports_kabaddi,
    fields: [
      FormFieldConfig(key: 'gameName', label: 'Game Name', isRequired: true),
      FormFieldConfig(key: 'category', label: 'Category'),
      FormFieldConfig(key: 'date', label: 'Date', type: FieldType.date),
      FormFieldConfig(key: 'winner', label: 'Winner'),
      FormFieldConfig(key: 'prize', label: 'Prize'),
    ],
  );

  static const nimarjanam = ModuleConfig(
    title: 'Nimarjanam',
    collectionName: 'nimarjanam',
    icon: Icons.directions_bus,
    fields: [
      FormFieldConfig(key: 'date', label: 'Date', type: FieldType.date, isRequired: true),
      FormFieldConfig(key: 'startingLocation', label: 'Starting Location'),
      FormFieldConfig(key: 'route', label: 'Route', type: FieldType.longText),
      FormFieldConfig(key: 'vehicleDetails', label: 'Vehicle Details'),
    ],
  );

  static const djEvents = ModuleConfig(
    title: 'DJ Events',
    collectionName: 'dj_events',
    icon: Icons.speaker,
    fields: [
      FormFieldConfig(key: 'eventName', label: 'Event Name', isRequired: true),
      FormFieldConfig(key: 'date', label: 'Date', type: FieldType.date),
      FormFieldConfig(key: 'djName', label: 'DJ Name'),
      FormFieldConfig(key: 'cost', label: 'Cost', type: FieldType.number),
    ],
  );

  static const previousCelebrations = ModuleConfig(
    title: 'Previous Celebrations',
    collectionName: 'previous_celebrations',
    icon: Icons.history,
    fields: [
      FormFieldConfig(key: 'year', label: 'Year', type: FieldType.number, isRequired: true),
      FormFieldConfig(key: 'eventName', label: 'Event Name'),
      FormFieldConfig(key: 'totalDonations', label: 'Total Donations', type: FieldType.number),
      FormFieldConfig(key: 'totalExpenses', label: 'Total Expenses', type: FieldType.number),
    ],
  );

  static const albums = ModuleConfig(
    title: 'Albums',
    collectionName: 'albums',
    icon: Icons.photo_album,
    fields: [
      FormFieldConfig(key: 'title', label: 'Album Title', isRequired: true),
      FormFieldConfig(key: 'description', label: 'Description', type: FieldType.longText),
      FormFieldConfig(key: 'coverImage', label: 'Cover Image', type: FieldType.image),
    ],
  );

  static const List<ModuleConfig> allModules = [
    aagamanam, annadanam, bhajana, aatalaPotilu, nimarjanam, djEvents,
    donations, donors, expenses, volunteers, members, sponsors,
    previousCelebrations, albums
  ];
}
