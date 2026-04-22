import 'package:flutter/material.dart';
import '../view_models/subject_detail_view_model.dart';

class SubjectDetailView extends StatelessWidget {
  final SubjectDetailViewModel viewModel;

  const SubjectDetailView({super.key, required this.viewModel});

  @override
  Widget build(BuildContext context) {
    return DefaultTabController(
      length: 4, // Planner, Kanban, Notas, Exercícios
      child: Scaffold(
        appBar: AppBar(
          backgroundColor:
              viewModel.materia.color, // A AppBar assume a cor da pasta
          title: Text(
            viewModel.materia.nome.toUpperCase(),
            style: const TextStyle(fontWeight: FontWeight.bold),
          ),
          bottom: const TabBar(
            isScrollable: true,
            indicatorColor: Colors.white,
            tabs: [
              Tab(icon: Icon(Icons.calendar_month), text: 'Planner'),
              Tab(icon: Icon(Icons.view_kanban), text: 'Kanban'),
              Tab(icon: Icon(Icons.edit_note), text: 'Notas'),
              Tab(icon: Icon(Icons.quiz), text: 'Exercícios'),
            ],
          ),
        ),
        body: const TabBarView(
          children: [
            Center(child: Text('Em breve: Planner')),
            Center(child: Text('Em breve: Kanban')),
            Center(child: Text('Em breve: Notas')),
            Center(child: Text('Em breve: Exercícios')),
          ],
        ),
      ),
    );
  }
}
