import 'package:equatable/equatable.dart';
import 'package:uuid/uuid.dart';

// Enum para os estados do Kanban (POO aplicada)
enum KanbanStatus { aFazer, estudando, revisar, concluido }

class Tarefa extends Equatable {
  final String id;
  final String materiaId;
  final String titulo;
  final KanbanStatus status;

  Tarefa({
    String? id,
    required this.materiaId,
    required this.titulo,
    this.status = KanbanStatus.aFazer,
  }) : id = id ?? const Uuid().v4();

  @override
  List<Object?> get props => [id, materiaId, titulo, status];

  // Método copyWith para imutabilidade
  Tarefa copyWith({String? titulo, KanbanStatus? status}) {
    return Tarefa(
      id: id,
      materiaId: materiaId,
      titulo: titulo ?? this.titulo,
      status: status ?? this.status,
    );
  }
}
