import 'package:flutter/material.dart';
import '../../../../data/models/tarefa_model.dart';

class KanbanColumn extends StatelessWidget {
  final String titulo;
  final List<Tarefa> tarefas;
  final Color corDestaque;

  const KanbanColumn({
    super.key,
    required this.titulo,
    required this.tarefas,
    required this.corDestaque,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      width: 250,
      margin: const EdgeInsets.all(8),
      decoration: BoxDecoration(
        color: Colors.white.withOpacity(0.05),
        borderRadius: BorderRadius.circular(12),
      ),
      child: Column(
        children: [
          Padding(
            padding: const EdgeInsets.all(12),
            child: Text(
              titulo,
              style: TextStyle(color: corDestaque, fontWeight: FontWeight.bold),
            ),
          ),
          Expanded(
            child: ListView.builder(
              itemCount: tarefas.length,
              itemBuilder: (context, index) => Card(
                color: Colors.white10,
                margin: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                child: ListTile(
                  title: Text(
                    tarefas[index].titulo,
                    style: const TextStyle(color: Colors.white, fontSize: 14),
                  ),
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }
}
