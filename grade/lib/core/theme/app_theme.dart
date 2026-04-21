import 'package:flutter/material.dart';

class AppTheme {
  // 1. As 10 cores personalizáveis para Pastas e Cards
  static const List<Color> gradeColors = [
    Color(0xFFF44336), // Vermelho
    Color(0xFFE91E63), // Rosa
    Color(0xFF9C27B0), // Roxo
    Color(0xFF673AB7), // Roxo Profundo
    Color(0xFF3F51B5), // Indigo
    Color(0xFF2196F3), // Azul
    Color(0xFF03A9F4), // Azul Claro
    Color(0xFF00BCD4), // Ciano
    Color(0xFF009688), // Teal
    Color(0xFF4CAF50), // Verde
  ];

  // 2. Tema Escuro (Black)
  static ThemeData get darkTheme => ThemeData(
    useMaterial3: true,
    brightness: Brightness.dark,
    scaffoldBackgroundColor: Colors.black,
    colorScheme: const ColorScheme.dark(
      primary: Colors.white,
      secondary: Colors.white70,
      surface: Color(0xFF121212), // Cinza quase preto para cards
    ),
    appBarTheme: const AppBarTheme(
      backgroundColor: Colors.black,
      elevation: 0,
      centerTitle: true,
    ),
  );

  // 3. Tema Claro (White)
  static ThemeData get lightTheme => ThemeData(
    useMaterial3: true,
    brightness: Brightness.light,
    scaffoldBackgroundColor: Colors.white,
    colorScheme: const ColorScheme.light(
      primary: Colors.black,
      secondary: Colors.black54,
      surface: Color(0xFFF5F5F5),
    ),
    appBarTheme: const AppBarTheme(
      backgroundColor: Colors.white,
      elevation: 0,
      centerTitle: true,
      titleTextStyle: TextStyle(color: Colors.black, fontSize: 20),
    ),
  );
}
