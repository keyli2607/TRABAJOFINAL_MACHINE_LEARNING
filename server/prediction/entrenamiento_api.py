import pandas as pd
import json
import numpy as np
import os
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_absolute_error, r2_score
import xgboost as xgb
import matplotlib.pyplot as plt
import seaborn as sns
from flask import Flask, request, jsonify
from flask_cors import CORS
import io
import base64

app = Flask(__name__)
CORS(app)

# Variables globales para persistencia en el servidor Flask
modelo_ultra = None
df_limpio = None
precision_r2 = 0.0
X_columnas = []
#Límites de precios para reducir valores extremos (en soles peruanos
PRICE_P1_SOLES = None
PRICE_P99_SOLES = None

# =====================================================================
# PASO A y B: INGESTA, LIMPIEZA Y ENTRENAMIENTO UNIFICADO
# =====================================================================
def inicializar_motor_ia():
    global modelo_ultra, df_limpio, precision_r2, X_columnas
    
    print("\n[CONFIG] Iniciando el pipeline del motor de IA...")
    
    # 1. Localización inteligente del archivo de datos
    nombre_csv = 'kc_house_data.csv'
    directorio_script = os.path.dirname(os.path.abspath(__file__))
    
    opciones_ruta = [
        os.path.abspath(os.path.join(directorio_script, '..', '..', nombre_csv)), # Estructura server/prediction/
        os.path.abspath(os.path.join(directorio_script, nombre_csv)),             # Misma carpeta
        os.path.abspath(nombre_csv)                                              # Raíz de ejecución terminal
    ]
    
    ruta_final = None
    for ruta in opciones_ruta:
        if os.path.exists(ruta):
            ruta_final = ruta
            break
            
    if not ruta_final:
        print(f"❌ Error crítico: No se encontró '{nombre_csv}' en ninguna ruta conocida.")
        return

    print(f"-> Dataset localizado con éxito en: {ruta_final}")
    df_raw = pd.read_csv(ruta_final)
    
    # 2. Ingeniería de Atributos del Pipeline Avanzado - Adaptado para Perú
    df_raw['house_age'] = 2026 - df_raw['anio_construccion']
    df_raw['is_renovated'] = 0  # Por ahora no tenemos datos de renovación
    df_raw['lot_ratio'] = df_raw['area_m2'] / (df_raw['area_terreno'] + 1)
    
    # Mapeo idéntico para entrenamiento y predicciones futuras (datos peruanos)
    df_api = df_raw.rename(columns={
        'habitaciones': 'rooms',
        'banos': 'bathrooms',
        'area_m2': 'surface',
        'condicion': 'condition',
        'calidad': 'quality_grade',
        'lat': 'latitude',
        'long': 'longitude',
        'area_terreno': 'neighbor_avg',
        'vista_mar': 'waterfront',
        'vista_ciudad': 'view',
        'precio_soles': 'price'
    })
    
    columnas_modelo = [
        'price', 'rooms', 'bathrooms', 'surface', 'condition', 'quality_grade', 
        'latitude', 'longitude', 'neighbor_avg', 'waterfront', 'view', 
        'house_age', 'is_renovated', 'lot_ratio'
    ]
    df_api = df_api[columnas_modelo]
    df_limpio = df_api.dropna()
    
    # Matrices de diseño
    global PRICE_P1_SOLES, PRICE_P99_SOLES
    PRICE_P1_SOLES = df_limpio['price'].quantile(0.01)
    PRICE_P99_SOLES = df_limpio['price'].quantile(0.99)

    X = df_limpio.drop(columns=['price'])
    y = df_limpio['price']
    # limitar valores extremos EN el target para reducir impacto de outliers extremos
    y_capped = y.clip(lower=PRICE_P1_SOLES, upper=PRICE_P99_SOLES)
    X_columnas = X.columns.tolist() # Respaldamos el orden de las columnas

    X_train, X_test, y_train, y_test = train_test_split(X, y_capped, test_size=0.2, random_state=42)
    
    # 3. Entrenamiento con Parámetros Calibrados de Máximo Ajuste
    print("Iniciando el motor Gradient Boosting de XGBoost (Configuración Óptima)...")
    parametros_ultra = {
        'n_estimators': 1500,        # Optimizado para entornos web de respuesta ágil
        'max_depth': 7,
        'learning_rate': 0.03,
        'subsample': 0.85,
        'colsample_bytree': 0.85,
        'tree_method': 'hist',
        'random_state': 42,
        'n_jobs': -1
    }
    
    modelo_ultra = xgb.XGBRegressor(**parametros_ultra)

    # Entrenar sobre la transformación log1p del target para mayor estabilidad
    y_train_log = np.log1p(y_train)
    modelo_ultra.fit(X_train, y_train_log)
    print("¡Entrenamiento completado con transformación log1p!")

    # Métricas descriptivas (reescalando predicciones para comparar en la unidad original)
    pred_log = modelo_ultra.predict(X_test)
    predicciones = np.expm1(pred_log)
    precision_r2 = r2_score(y_test, predicciones)
    mae = mean_absolute_error(y_test, predicciones)
    
    print("\n================ MÁXIMO RENDIMIENTO LOGRADO ================")
    print(f" Precisión Absoluta del Modelo (R² Score): {precision_r2 * 100:.2f}%")
    print(f" Margen de Error Promedio Real (MAE): S/. {mae:,.2f} soles")
    print("=============================================================")

    # 4. Exportación Estática de Gráficos de Métricas Generales
    try:
        sns.set_theme(style="whitegrid")
        fig, axes = plt.subplots(1, 2, figsize=(16, 6))
        
        # Gráfico 1: Dispersión (predicciones reescaladas)
        sns.scatterplot(x=y_test, y=predicciones, ax=axes[0], alpha=0.4, color="#2b5c8f")
        limites = [min(y_test.min(), predicciones.min()), max(y_test.max(), predicciones.max())]
        axes[0].plot(limites, limites, color="#d9534f", linestyle="--", linewidth=2, label="Predicción Perfecta")
        axes[0].set_title(f"Valores Reales vs. Predicciones\n(R²: {precision_r2 * 100:.2f}%)", fontsize=14, pad=10)
        axes[0].set_xlabel("Precio Real (Soles - PEN)", fontsize=12)
        axes[0].set_ylabel("Precio Predicho (Soles - PEN)", fontsize=12)
        axes[0].legend()
        
        # Gráfico 2: Importancias en Español
        traduccion_variables = {
            'waterfront': 'Vista al Agua', 'quality_grade': 'Grado de Calidad de Construcción',
            'surface': 'Superficie Habitable', 'view': 'Calidad de la Vista',
            'latitude': 'Latitud (Ubicación N-S)', 'longitude': 'Longitud (Ubicación E-O)',
            'is_renovated': '¿Está Renovada?', 'bathrooms': 'Cantidad de Baños',
            'house_age': 'Antigüedad de la Casa', 'neighbor_avg': 'Promedio Superficie Vecinos',
            'neighbor_lot_avg': 'Promedio Terreno Vecinos', 'condition': 'Condición de Mantenimiento',
            'lot_ratio': 'Ratio Construcción/Terreno', 'rooms': 'Cantidad de Dormitorios'
        }
        
        df_importancia = pd.DataFrame({'Atributo': X_columnas, 'Importancia': modelo_ultra.feature_importances_})
        df_importancia['Atributo'] = df_importancia['Atributo'].map(traduccion_variables).fillna(df_importancia['Atributo'])
        df_importancia = df_importancia.sort_values(by='Importancia', ascending=False)
        
        sns.barplot(x='Importancia', y='Atributo', data=df_importancia, ax=axes[1], palette="Blues_r", hue='Atributo', legend=False)
        axes[1].set_title("Importancia de las Variables en el Modelo XGBoost", fontsize=14, pad=10)
        axes[1].set_xlabel("Peso Relativo de Importancia", fontsize=12)
        axes[1].set_ylabel("Atributos", fontsize=12)
        
        plt.tight_layout()
        plt.savefig("rendimiento_modelo.png", dpi=300)
        plt.close()
        print("[INFO] El gráfico general de métricas se guardó como 'rendimiento_modelo.png'.")
    except Exception as ge:
        print(f"⚠️ Nota: No se pudo generar el archivo PNG estático ({ge}), continuando...")

# Inicialización obligatoria del modelo al arrancar el hilo de Flask
inicializar_motor_ia()

# =====================================================================
# ENDPOINT DE INTERRUPCIÓN: PREDICCIÓN EN TIEMPO REAL
# =====================================================================
@app.route('/predict', methods=['POST'])
def predict():
    global modelo_ultra, df_limpio, precision_r2, X_columnas

    if modelo_ultra is None or df_limpio is None:
        return jsonify({"mensaje": "El motor de IA no se inicializó correctamente debido a la falta del dataset."}), 500

    try:
        data = request.json
        
        # Validar campos obligatorios entrantes desde React
        campos_obligatorios = ['tipo', 'area', 'habitaciones', 'banos', 'ciudad', 'antiguedad', 'estado']
        if not all(campo in data for campo in campos_obligatorios):
            return jsonify({"mensaje": "Estructura de datos incompleta. Verifique los campos enviados."}), 400

        # Transformación de Unidades: Mantener en metros cuadrados (datos peruanos)
        superficie_m2 = float(data['area'])
        cuartos = int(data['habitaciones'])
        banos = float(data['banos'])
        antiguedad = int(data['antiguedad'])
        
        # Mapeo de perfiles cualitativos a escala numérica del dataset original
        mapeo_estados = {'Excelente': 5, 'Bueno': 4, 'Regular': 3, 'Bajo': 2, 'Malo': 1}
        valor_condicion = mapeo_estados.get(data['estado'], 3)

        # Reconstrucción precisa del diccionario de entrada con el orden exacto de entrenamiento
        datos_entrada_dict = {
            'rooms': cuartos,
            'bathrooms': banos,
            'surface': superficie_m2,
            'condition': valor_condicion,
            'quality_grade': df_limpio['quality_grade'].median(), # Imputación por mediana central
            'latitude': df_limpio['latitude'].mean(),
            'longitude': df_limpio['longitude'].mean(),
            'neighbor_avg': df_limpio['neighbor_avg'].mean(),
            'waterfront': 0,
            'view': 0,
            'house_age': antiguedad,
            'is_renovated': 0,
            'lot_ratio': superficie_m2 / (df_limpio['neighbor_avg'].mean() + 1)
        }
        
        # Estructurar DataFrame garantizando el orden matemático estricto exigido por XGBoost
        df_prediccion = pd.DataFrame([datos_entrada_dict], columns=X_columnas)
        
        # Ejecución del cálculo predictivo: el modelo fue entrenado sobre log1p
        pred_log_single = modelo_ultra.predict(df_prediccion)[0]
        prediccion_soles = float(np.expm1(pred_log_single))
        if prediccion_soles < 0:
            prediccion_soles = float(df_limpio['price'].median())  # fallback

        # Ya está en soles peruanos, sin conversión necesaria
        precio_pen = prediccion_soles

        # Generación de umbrales financieros simétricos (Intervalo de Confianza del 10%)
        monto_central = round(precio_pen)
        monto_minimo = round(precio_pen * 0.90)
        monto_maximo = round(precio_pen * 1.10)

        # Clipping de salida usando percentiles calculados en entrenamiento (seguridad)
        clipped = False
        allowed_min = None
        allowed_max = None
        if globals().get('PRICE_P1_SOLES') is not None and globals().get('PRICE_P99_SOLES') is not None:
            allowed_min = round(PRICE_P1_SOLES)
            allowed_max = round(PRICE_P99_SOLES)
            if monto_central < allowed_min:
                monto_central = allowed_min
                clipped = True
            if monto_central > allowed_max:
                monto_central = allowed_max
                clipped = True
        
        # Función auxiliar para convertir la figura actual a Base64
        def render_plot_to_base64():
            buffer_memoria = io.BytesIO()
            plt.savefig(buffer_memoria, format='png', bbox_inches='tight', dpi=150)
            buffer_memoria.seek(0)
            imagen = base64.b64encode(buffer_memoria.getvalue()).decode('utf-8')
            plt.close()
            return imagen

        # --- GRÁFICO ÚNICO: REAL VS PREDICHO ---
        # Scatter Real vs Predicción sobre una muestra del conjunto (predicciones reescaladas)
        df_muestra = df_limpio.sample(n=min(300, len(df_limpio)), random_state=42)
        X_muestra = df_muestra.drop(columns=['price'])
        y_muestra = df_muestra['price']
        pred_log_muestra = modelo_ultra.predict(X_muestra)
        predicciones_muestra = np.expm1(pred_log_muestra)

        plt.figure(figsize=(12, 8))
        sns.scatterplot(x=y_muestra, y=predicciones_muestra, alpha=0.4, color="#2b5c8f", s=80)
        limite_max = max(y_muestra.max(), predicciones_muestra.max())
        plt.plot([0, limite_max], [0, limite_max], color="#d9534f", linestyle="--", linewidth=3, label="Predicción Perfecta")
        plt.title(f'Precio Real vs. Predicho\n(Precisión del Modelo: {precision_r2 * 100:.2f}%)', fontsize=16, fontweight='bold', pad=20)
        plt.xlabel('Precio Real (Soles - PEN)', fontsize=13)
        plt.ylabel('Precio Predicho (Soles - PEN)', fontsize=13)
        plt.grid(True, linestyle=':', alpha=0.6)
        plt.legend(loc='upper left', fontsize=11)
        plt.tight_layout()
        
        def render_plot_to_base64():
            buffer_memoria = io.BytesIO()
            plt.savefig(buffer_memoria, format='png', bbox_inches='tight', dpi=150)
            buffer_memoria.seek(0)
            imagen = base64.b64encode(buffer_memoria.getvalue()).decode('utf-8')
            plt.close()
            return imagen
        
        graph_base64 = render_plot_to_base64()

        # Respuesta JSON limpia estructurada para los controladores del cliente
        payload = {
            "amount": monto_central,
            "min": monto_minimo,
            "max": monto_maximo,
            "precision": round(precision_r2 * 100, 2),
            "graph_base64": graph_base64,
            "clipped": clipped
        }
        if allowed_min is not None and allowed_max is not None:
            payload['allowed_min'] = allowed_min
            payload['allowed_max'] = allowed_max

        return jsonify(payload)

    except Exception as e:
        print(f"❌ Fallo interno durante el procesamiento del endpoint /predict: {e}")
        return jsonify({"mensaje": f"Error en la ejecución del cálculo matemático del motor: {e}"}), 500

if __name__ == '__main__':
    print("\n🚀 Servidor de IA activo en el puerto 5000")
    print("Esperando peticiones de Node.js...")
    app.run(port=5000, debug=True, use_reloader=False)