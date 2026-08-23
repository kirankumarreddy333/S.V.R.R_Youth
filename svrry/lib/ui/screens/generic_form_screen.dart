import 'package:flutter/material.dart';
import '../../core/models/module_config.dart';
import '../../services/crud_service.dart';

class GenericFormScreen extends StatefulWidget {
  final ModuleConfig module;
  final String? docId;
  final Map<String, dynamic>? initialData;

  const GenericFormScreen({
    super.key,
    required this.module,
    this.docId,
    this.initialData,
  });

  @override
  State<GenericFormScreen> createState() => _GenericFormScreenState();
}

class _GenericFormScreenState extends State<GenericFormScreen> {
  final _formKey = GlobalKey<FormState>();
  final Map<String, dynamic> _formData = {};
  bool _isSaving = false;
  final CrudService _crudService = CrudService();

  @override
  void initState() {
    super.initState();
    if (widget.initialData != null) {
      _formData.addAll(widget.initialData!);
    }
  }

  void _save() async {
    if (!_formKey.currentState!.validate()) return;
    _formKey.currentState!.save();

    setState(() => _isSaving = true);
    try {
      if (widget.docId == null) {
        await _crudService.addDocument(widget.module.collectionName, _formData);
      } else {
        await _crudService.updateDocument(widget.module.collectionName, widget.docId!, _formData);
      }
      if (mounted) {
        Navigator.pop(context);
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('\${widget.module.title} saved successfully.')),
        );
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Error saving: $e')),
        );
      }
    } finally {
      if (mounted) {
        setState(() => _isSaving = false);
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text(widget.docId == null ? 'Add \${widget.module.title}' : 'Edit \${widget.module.title}'),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16),
        child: Form(
          key: _formKey,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              ...widget.module.fields.map((field) => Padding(
                padding: const EdgeInsets.only(bottom: 16.0),
                child: _buildField(field),
              )),
              const SizedBox(height: 24),
              SizedBox(
                height: 50,
                child: ElevatedButton(
                  onPressed: _isSaving ? null : _save,
                  style: ElevatedButton.styleFrom(
                    backgroundColor: const Color(0xFFFF9933),
                    foregroundColor: Colors.black,
                  ),
                  child: _isSaving
                      ? const CircularProgressIndicator(color: Colors.black)
                      : Text(widget.docId == null ? 'Save' : 'Update', style: const TextStyle(fontSize: 16)),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildField(FormFieldConfig field) {
    switch (field.type) {
      case FieldType.text:
      case FieldType.number:
      case FieldType.longText:
        return TextFormField(
          initialValue: _formData[field.key]?.toString(),
          decoration: InputDecoration(
            labelText: field.label,
            border: const OutlineInputBorder(),
          ),
          keyboardType: field.type == FieldType.number ? TextInputType.number : TextInputType.text,
          maxLines: field.type == FieldType.longText ? 3 : 1,
          validator: (value) {
            if (field.isRequired && (value == null || value.isEmpty)) {
              return 'Please enter \${field.label}';
            }
            return null;
          },
          onSaved: (value) => _formData[field.key] = value,
        );
      case FieldType.dropdown:
        return DropdownButtonFormField<String>(
          value: _formData[field.key] as String?,
          decoration: InputDecoration(
            labelText: field.label,
            border: const OutlineInputBorder(),
          ),
          items: field.options?.map((option) => DropdownMenuItem(
            value: option,
            child: Text(option),
          )).toList() ?? [],
          onChanged: (value) => setState(() => _formData[field.key] = value),
          onSaved: (value) => _formData[field.key] = value,
          validator: (value) {
            if (field.isRequired && value == null) {
              return 'Please select \${field.label}';
            }
            return null;
          },
        );
      case FieldType.date:
        return TextFormField(
          initialValue: _formData[field.key]?.toString(),
          decoration: InputDecoration(
            labelText: field.label,
            border: const OutlineInputBorder(),
            suffixIcon: const Icon(Icons.calendar_today),
          ),
          readOnly: true,
          onTap: () async {
            final date = await showDatePicker(
              context: context,
              initialDate: DateTime.now(),
              firstDate: DateTime(2000),
              lastDate: DateTime(2100),
            );
            if (date != null) {
              setState(() {
                _formData[field.key] = "\${date.year}-\${date.month.toString().padLeft(2, '0')}-\${date.day.toString().padLeft(2, '0')}";
              });
            }
          },
          key: ValueKey(_formData[field.key]), // force update on state change
          onSaved: (value) => _formData[field.key] = value,
        );
      case FieldType.image:
        return Container(
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            border: Border.all(color: Colors.grey),
            borderRadius: BorderRadius.circular(4),
          ),
          child: Column(
            children: [
              Text('\${field.label} Upload', style: const TextStyle(color: Colors.grey)),
              const SizedBox(height: 8),
              ElevatedButton.icon(
                onPressed: () {
                  // TODO: Implement image picker and Firebase Storage upload
                  ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Image upload coming soon')));
                },
                icon: const Icon(Icons.upload_file),
                label: const Text('Select Image'),
              ),
              if (_formData[field.key] != null) ...[
                const SizedBox(height: 8),
                const Text('Image uploaded successfully', style: TextStyle(color: Colors.green)),
              ]
            ],
          ),
        );
    }
  }
}
