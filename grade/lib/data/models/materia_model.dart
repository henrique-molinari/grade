import 'package:equatable/equatable.dart';
import 'package:flutter/material.dart'; 
import 'package:uuid/uuid.dart';

class Materia extends Equatable {
  final String id;
  final String nome;
  final int colorValue;

  Materia({
    String? id,
    required this.nome,
    required this.colorValue,
  }) : id = id ?? const Uuid().v4();

  // ADICIONE ESTA LINHA: Ela converte o int em Color
  Color get color => Color(colorValue); 

  @override
  List<Object?> get props => [id, nome, colorValue];

  Materia copyWith({String? nome, int? colorValue}) {
    return Materia(
      id: id,
      nome: nome ?? this.nome,
      colorValue: colorValue ?? this.colorValue,
    );
  }
}