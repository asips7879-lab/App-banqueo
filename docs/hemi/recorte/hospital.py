# Arma el fondo vivo de Interno (img/fondos/interno/) con las láminas de Jorge: recorta a los personajes de las láminas
# verticales (se ven más grandes), les dibuja las piernas que andan, la rueda y las muletas, saca la ambulancia de su sitio
# y guarda lo que tapa a la gente. Herramienta de desarrollo: la app y las pruebas no la usan (ver README.md).
# Uso, desde la raíz del repo: python -I docs/hemi/recorte/hospital.py [personajes | sueltos | escenario]
# Imprime las cajas de cada pieza para js/fondos.js.
import os
import sys
import cv2
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import campus
from campus import CUADROS, RAIZ, TINTA, Z, baja, guarda, pierna, rellena, silueta, suave, zancada

campus.SAL = os.path.join(RAIZ, 'img/fondos/interno')
NEGRO, GRIS, CLARO = (30, 28, 28), (158, 150, 146), (226, 216, 208)
MARINO, VERDEAGUA, ORO = (96, 58, 38), (160, 158, 62), (100, 178, 238)


def lee(nombre):
    return cv2.imread(os.path.join(RAIZ, 'docs/hemi/referencias/fondo-interno', f'{nombre}.webp'))


def corta(im, contorno, c, trazos=(), dentro=4, fuera=4):
    x0, y0, x1, y1 = c
    d = np.array((x0, y0))
    return silueta(im[y0:y1, x0:x1], np.array(contorno) - d, [np.array(t) - d for t in trazos], dentro, fuera)


def solo_calido(alfa, color, zonas):
    """En `zonas` (ramas y manos, con fondo entre medio) deja lo naranja o rojo con su línea."""
    b, g, r = (color[..., i].astype(np.float32) for i in range(3))
    piel = ((r > 124) & (r > g + 14) & (r > b + 32)).astype(np.uint8)
    n, z, d, _ = cv2.connectedComponentsWithStats(piel)
    piel = np.isin(z, [i for i in range(1, n) if d[i, 4] > 9 * Z * Z]).astype(np.uint8)
    piel = cv2.dilate(piel, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (round(3.4 * Z) * 2 + 1,) * 2))
    return np.where(zonas > 0, alfa * np.clip(suave(piel, 2), 0, 1), alfa)


class Lienzo:
    """Una capa transparente a tamaño Z donde se pega y se dibuja en píxeles de la lámina."""

    def __init__(self, x0, y0, x1, y1):
        self.x0, self.y0 = x0, y0
        self.color = np.zeros(((y1 - y0) * Z, (x1 - x0) * Z, 3), np.float32)
        self.alfa = np.zeros(self.color.shape[:2], np.float32)

    def pega(self, alfa, color):
        a = alfa[..., None]
        total = alfa + self.alfa * (1 - alfa)
        self.color = (color * a + self.color * self.alfa[..., None] * (1 - a)) / np.maximum(total, 1e-3)[..., None]
        self.alfa = total

    def punto(self, p):
        return tuple(int(round((v - o) * Z * 16)) for v, o in zip(p, (self.x0, self.y0)))

    def trazo(self, puntos, color, ancho):
        m = np.zeros(self.alfa.shape, np.uint8)
        cv2.polylines(m, [np.int32([self.punto(p) for p in puntos])], False, 255, max(1, round(ancho * Z)), cv2.LINE_AA, 4)
        self.pega(m / 255, np.float32(color))

    def llena(self, puntos, color):
        m = np.zeros(self.alfa.shape, np.uint8)
        cv2.fillPoly(m, [np.int32([self.punto(p) for p in puntos])], 255, cv2.LINE_AA, 4)
        self.pega(m / 255, np.float32(color))

    def elipse(self, centro, rx, ry, color, giro=0):
        m = np.zeros(self.alfa.shape, np.uint8)
        cv2.ellipse(m, self.punto(centro), (int(rx * Z * 16), int(ry * Z * 16)), giro, 0, 360, 255, -1, cv2.LINE_AA, 4)
        self.pega(m / 255, np.float32(color))

    def barra(self, puntos, ancho, color=GRIS):
        self.trazo(puntos, TINTA, ancho + 5)
        self.trazo(puntos, color, ancho)


def pantalon(l, cadera, f, g):
    """Pierna de pantalón ancho con zapato: cadera, rodilla que dobla, tobillo; `franja` es la cinta que brilla."""
    ancho, (largo_pie, alto_pie) = g['ancho'], g['pie']
    largo = g['suelo'] - cadera[1]
    x, alza, giro = zancada(f, g['paso'], largo * 0.16)
    tob = np.array((cadera[0] + x, g['suelo'] - alto_pie * 0.8 - alza))
    medio = (np.array(cadera) + tob) / 2 + (largo * (0.08 + 0.2 * (alza > 0) * np.sin(np.pi * (f - 0.5) * 2)), 0)
    t = np.linspace(0, 1, 30)[:, None]
    curva = (1 - t) ** 2 * np.array(cadera) + 2 * t * (1 - t) * medio + t ** 2 * tob
    a = np.radians(giro)
    eje = np.array((np.cos(a), np.sin(a)))
    pie = [tob + eje * largo_pie * -0.1 + (0, alto_pie * 0.3), tob + eje * largo_pie * 0.48 + (0, alto_pie * 0.3)]
    l.trazo(pie, TINTA, alto_pie), l.trazo(pie, g['zapato'], alto_pie - 7)
    fin = curva[:27]  # el ruedo cae recto sobre el zapato
    l.trazo(fin, TINTA, ancho), l.trazo(fin, g['color'], ancho - 7)
    if 'franja' in g:
        i, j = curva[17], curva[20]
        n = np.array((-(j - i)[1], (j - i)[0])) / np.hypot(*(j - i)) * (ancho - 7) / 2
        l.llena([i - n, i + n, j + n, j - n], g['franja'])


def fideo(l, cadera, f, g):
    """Pierna delgada con pie, la de campus.py."""
    x, alza, giro = zancada(f, g['paso'], (g['suelo'] - cadera[1]) * 0.26)
    capa = np.zeros((*l.alfa.shape, 4), np.uint8)
    quita = lambda p: (p[0] - l.x0, p[1] - l.y0)
    pierna(capa, quita(cadera), quita((cadera[0] + x, g['suelo'] - g['ancho'] * 0.55 - alza)), giro, g['color'], g['ancho'], (g['suelo'] - cadera[1]) * 0.16, g.get('zapato'))
    l.pega(capa[..., 3].astype(np.float32) / 255, capa[..., :3].astype(np.float32))


def rueda(l, centro, rx, ry, giro, rayos=9):
    """La rueda grande de la silla, un poco de lado."""
    en = lambda r, a: (centro[0] + rx * r * np.cos(a), centro[1] + ry * r * np.sin(a))
    aro = lambda r: [en(r, a) for a in np.linspace(0, 2 * np.pi, 60)]
    for i in range(rayos):
        a = np.radians(giro + i * 360 / rayos)
        l.trazo([en(0.1, a), en(0.8, a)], TINTA, 4.4), l.trazo([en(0.1, a), en(0.8, a)], GRIS, 1.8)
    l.trazo(aro(0.77), TINTA, 6), l.trazo(aro(0.77), CLARO, 2.4)
    l.trazo(aro(0.91), NEGRO, 8)
    l.elipse(centro, rx * 0.16, ry * 0.14, TINTA), l.elipse(centro, rx * 0.09, ry * 0.08, GRIS)


def muleta(l, arriba, abajo, f, paso):
    """Cuelga de la axila y apoya la punta: dos barras hasta la mano y una hasta el suelo."""
    x, alza, _ = zancada(f, paso, 9)
    p, q = np.array(arriba, float), np.array((abajo[0] + x, abajo[1] - alza), float)
    en = lambda t, lado=0: p + (q - p) * t + (lado, 0)
    for lado in (-7, 7):
        l.barra([en(0.02, lado), en(0.5, lado), en(0.78, lado * 0.15)], 2.6)
    l.barra([en(0.72), en(0.98)], 4)
    l.barra([en(0.96), en(1)], 6, NEGRO)
    l.barra([en(0, -9), en(0, 9)], 7, (70, 62, 58))


# Cada grupo: su lámina, su caja (izquierda, arriba, derecha), el suelo, dónde empiezan las piernas, a qué parte del tamaño de la
# lámina se guarda, y el contorno a mano de cada cuerpo (el borde exacto lo busca `silueta`) con trazos por dentro de lo delgado.
GRUPOS = {
    'doctor': dict(
        lamina='gente-izquierda', caja=(616, 1042, 760), suelo=1263, tope=1206, sale=0.75, avance=29 * 4,
        cuerpos=[([(673,1048),(684,1051),(695,1050),(702,1055),(710,1060),(718,1068),(721,1077),(726,1088),(727,1100),(724,1110),(720,1120),(714,1129),(708,1134),(712,1144),(715,1149),(722,1147),(732,1145),(745,1147),(746,1152),(740,1166),(740,1172),(736,1180),(731,1182),(728,1190),(716,1191),(713,1194),(718,1222),(712,1226),(699,1230),(696,1220),(690,1216),(684,1219),(680,1230),(675,1233),(650,1229),(636,1222),(639,1200),(641,1197),(634,1184),(629,1170),(632,1155),(640,1140),(648,1132),(640,1125),(634,1113),(636,1107),(631,1098),(633,1085),(636,1072),(645,1064),(650,1057),(662,1055),(668,1049)], [])],
        piernas=[dict(a=(662,1216), b=(692,1214), como='pantalon', color=(70,52,50), zapato=(78,60,56), ancho=20, pie=(28,16), paso=29)]),
    'familia': dict(
        lamina='gente-izquierda', caja=(832, 1098, 1076), suelo=1279, tope=1216, sale=1, avance=22 * 4,
        calido=[[(1045,1230),(1070,1230),(1070,1254),(1045,1254)]],
        brazo=[(983,1220),(996,1228),(1012,1236)],  # el del chiquito, de la mano
        cuerpos=[
            ([(914,1104),(935,1108),(950,1117),(962,1130),(970,1147),(973,1168),(970,1190),(975,1200),(979,1208),(985,1212),(988,1218),(988,1225),(984,1230),(978,1231),(972,1226),(971,1216),(966,1206),(958,1215),(945,1226),(930,1231),(912,1232),(895,1230),(880,1224),(868,1214),(862,1205),(859,1212),(858,1220),(863,1230),(860,1233),(856,1231),(857,1240),(852,1242),(846,1240),(841,1232),(842,1226),(848,1217),(850,1205),(855,1190),(855,1180),(852,1165),(855,1148),(862,1132),(873,1117),(890,1108)],
             [[(866,1185),(854,1205),(852,1222),(852,1236)],[(972,1200),(977,1214),(981,1226)]]),
            ([(1026,1182),(1040,1185),(1051,1196),(1056,1210),(1053,1224),(1046,1233),(1056,1236),(1061,1234),(1066,1240),(1067,1247),(1060,1250),(1054,1246),(1044,1243),(1044,1251),(1038,1252),(1034,1257),(1020,1257),(1011,1254),(1013,1241),(1005,1236),(1000,1226),(997,1215),(996,1205),(1000,1193),(1012,1184)],
             [[(1046,1238),(1062,1243)]])],
        # el chiquito da dos pasos por cada uno del grande
        piernas=[dict(a=(896,1224), b=(936,1224), como='fideo', color=(50,48,200), ancho=13, paso=22),
                 dict(a=(1017,1251), b=(1030,1252), como='fideo', color=(72,96,212), ancho=9, paso=11, suelo=1277, ritmo=2)]),
    'muletas': dict(
        lamina='gente-entrada', caja=(664, 974, 888), suelo=1246, tope=1112, sale=0.75, avance=20 * 4,
        calido=[[(664,974),(820,974),(820,1100),(784,1100),(777,1060),(779,1044),(755,1030),(743,1030),(720,1042),(721,1080),(690,1110),(664,1110)]],
        cuerpos=[
            ([(724,1000),(729,1000),(735,1004),(731,996),(729,993),(734,997),(741,1002),(744,1000),(741,988),(742,981),(747,981),(748,990),(749,1001),(755,1006),(762,1000),(766,992),(768,986),(771,986),(770,996),(765,1005),(756,1011),(752,1018),(754,1026),(762,1034),(774,1038),(784,1033),(788,1025),(788,1010),(787,1002),(791,1002),(792,1011),(795,1008),(796,1000),(800,1000),(799,1010),(793,1018),(791,1028),(797,1025),(804,1020),(812,1019),(813,1022),(805,1025),(798,1031),(806,1034),(806,1038),(796,1036),(786,1038),(779,1045),(777,1060),(778,1068),(786,1071),(796,1070),(802,1064),(806,1062),(808,1064),(813,1064),(814,1067),(808,1070),(800,1072),(796,1076),(803,1080),(810,1086),(809,1089),(800,1085),(793,1080),(795,1088),(798,1095),(795,1098),(790,1092),(788,1082),(784,1076),(778,1075),(775,1082),(766,1091),(759,1098),(756,1108),(755,1116),(760,1124),(771,1131),(775,1142),(779,1156),(783,1168),(780,1176),(772,1177),(766,1172),(765,1162),(769,1160),(768,1150),(763,1138),(754,1131),(751,1126),(750,1140),(750,1165),(752,1182),(744,1184),(734,1184),(727,1189),(720,1190),(726,1178),(728,1150),(729,1132),(728,1122),(722,1124),(713,1134),(712,1145),(713,1160),(718,1166),(719,1176),(716,1184),(710,1186),(704,1183),(703,1172),(706,1166),(705,1150),(703,1138),(708,1128),(718,1118),(726,1110),(728,1100),(726,1088),(720,1078),(710,1077),(703,1080),(700,1094),(697,1094),(697,1085),(700,1078),(692,1079),(686,1080),(686,1078),(694,1074),(688,1070),(682,1069),(683,1066),(692,1068),(700,1071),(712,1069),(718,1062),(720,1050),(717,1043),(708,1039),(696,1041),(686,1042),(684,1040),(692,1037),(688,1034),(678,1032),(676,1029),(686,1029),(697,1033),(707,1032),(704,1024),(698,1018),(690,1010),(689,1006),(694,1008),(702,1016),(702,1010),(705,1009),(708,1018),(712,1030),(720,1038),(734,1036),(743,1030),(745,1020),(743,1010),(735,1008),(727,1004)],
             [[(726,1002),(738,1006),(748,1012)],[(730,995),(742,1004)],[(744,983),(746,1000),(749,1030)],[(769,988),(764,1001),(752,1012)],[(789,1004),(790,1024),(780,1040)],[(798,1002),(796,1010),(791,1018)],[(811,1021),(800,1026),(788,1036)],[(804,1036),(794,1032)],[(780,1072),(796,1073),(804,1066),(812,1066)],[(795,1074),(808,1087)],[(788,1075),(792,1088),(796,1095)],[(715,1073),(700,1074),(684,1068)],[(702,1076),(698,1092)],[(700,1075),(688,1079)],[(716,1040),(700,1036),(678,1031)],[(704,1037),(686,1041)],[(712,1034),(706,1024),(691,1008)],[(706,1022),(704,1011)],[(724,1117),(709,1134),(709,1160),(711,1180)],[(754,1122),(768,1135),(776,1165),(774,1174)]]),
            ([(833,1133),(848,1136),(860,1146),(869,1160),(870,1175),(866,1187),(873,1191),(878,1202),(876,1207),(870,1208),(866,1204),(868,1198),(861,1193),(852,1201),(838,1207),(823,1207),(810,1202),(800,1192),(794,1194),(792,1202),(787,1202),(785,1194),(790,1186),(796,1184),(794,1172),(796,1158),(806,1144),(818,1136)],
             [[(797,1188),(789,1198)],[(864,1190),(874,1204)]])],
        piernas=[dict(a=(817,1200), b=(845,1200), como='fideo', color=(152,62,98), ancho=10, paso=20, suelo=1240)]),
    'silla': dict(
        lamina='gente-entrada', caja=(964, 1070, 1268), suelo=1418, tope=1272, sale=0.7, avance=36 * 4,
        calido=[[(1086,1120),(1250,1120),(1250,1260),(1190,1260),(1181,1230),(1179,1192),(1165,1198),(1140,1184),(1110,1206),(1086,1204)]],
        cuerpos=[
            ([(995,1098),(1010,1088),(1030,1078),(1048,1078),(1066,1084),(1064,1096),(1061,1107),(1072,1115),(1080,1128),(1083,1145),(1081,1165),(1074,1180),(1062,1193),(1056,1197),(1066,1207),(1078,1224),(1076,1228),(1066,1233),(1060,1238),(1058,1250),(1064,1252),(1072,1254),(1080,1260),(1076,1267),(1066,1270),(1059,1268),(1060,1290),(1045,1292),(1020,1292),(1000,1289),(990,1281),(994,1265),(998,1245),(996,1232),(996,1212),(1000,1203),(1010,1196),(1004,1190),(992,1176),(985,1160),(984,1142),(989,1126),(998,1116),(1008,1114),(1003,1104)],
             [[(1010,1244),(1035,1258),(1070,1262)],[(1062,1205),(1072,1224)]]),
            ([(1072,1197),(1084,1197),(1092,1195),(1090,1185),(1087,1176),(1091,1174),(1097,1184),(1102,1195),(1110,1201),(1122,1199),(1130,1191),(1131,1178),(1127,1169),(1115,1162),(1106,1152),(1106,1148),(1114,1152),(1122,1158),(1124,1145),(1122,1130),(1126,1127),(1129,1135),(1131,1150),(1134,1161),(1139,1156),(1144,1144),(1148,1141),(1149,1146),(1145,1158),(1141,1170),(1145,1184),(1155,1194),(1165,1196),(1175,1190),(1181,1178),(1182,1165),(1182,1155),(1186,1154),(1187,1165),(1189,1175),(1197,1170),(1206,1160),(1210,1159),(1211,1163),(1203,1173),(1196,1180),(1208,1182),(1208,1187),(1195,1186),(1186,1187),(1181,1195),(1180,1212),(1182,1226),(1189,1235),(1200,1234),(1209,1228),(1218,1218),(1224,1217),(1222,1223),(1214,1231),(1228,1229),(1242,1230),(1240,1235),(1225,1236),(1214,1238),(1221,1245),(1228,1250),(1225,1253),(1214,1248),(1204,1243),(1194,1243),(1186,1252),(1185,1268),(1191,1281),(1203,1287),(1217,1290),(1225,1297),(1229,1306),(1229,1325),(1232,1345),(1238,1368),(1244,1370),(1250,1382),(1255,1395),(1258,1398),(1254,1404),(1240,1408),(1234,1414),(1226,1416),(1216,1414),(1212,1408),(1200,1412),(1180,1418),(1168,1420),(1164,1410),(1160,1392),(1156,1382),(1152,1392),(1156,1404),(1156,1420),(1150,1431),(1140,1433),(1131,1425),(1128,1412),(1132,1400),(1137,1390),(1138,1381),(1124,1381),(1112,1371),(1110,1350),(1104,1335),(1092,1322),(1092,1300),(1090,1275),(1085,1262),(1078,1256),(1080,1251),(1090,1249),(1084,1246),(1076,1242),(1066,1239),(1061,1237),(1062,1232),(1072,1234),(1066,1227),(1070,1227),(1080,1234),(1090,1238),(1100,1236),(1106,1226),(1104,1212),(1096,1203),(1086,1200),(1074,1200)],
             [[(1074,1198),(1094,1199),(1106,1206)],[(1089,1176),(1097,1192)],[(1125,1130),(1127,1155),(1134,1168)],[(1108,1151),(1125,1163)],[(1147,1143),(1139,1165)],[(1184,1157),(1185,1180)],[(1208,1162),(1188,1181)],[(1206,1185),(1190,1183)],[(1240,1232),(1212,1234),(1192,1239)],[(1223,1219),(1208,1233)],[(1225,1251),(1206,1238)],[(1064,1235),(1082,1241),(1104,1244)],[(1080,1254),(1090,1262),(1095,1300)],[(1128,1379),(1150,1378)],[(1142,1360),(1142,1400)],[(1246,1375),(1254,1398)]])],
        huecos=[[(1129,1364),(1139,1364),(1139,1374),(1129,1373)], [(1196,1381),(1209,1377),(1210,1392),(1200,1396)], [(1191,1158),(1204,1158),(1196,1167),(1191,1170)]],
        ruedas=((1089,1370), 38, 53),
        piernas=[dict(a=(1013,1284), b=(1042,1284), como='pantalon', color=VERDEAGUA, zapato=(244,240,238), ancho=33, pie=(34,20), paso=36, suelo=1408)]),
    'camilla': dict(
        lamina='gente-derecha', caja=(96, 1100, 712), suelo=1524, tope=1346, sale=0.6, avance=44 * 4,
        # a las piernas del rojo, que va detrás, las tapa la camilla
        piernas=[dict(a=(556,1362), b=(622,1362), como='pantalon', color=MARINO, zapato=(38,34,34), ancho=40, pie=(46,25), paso=44, suelo=1470, franja=CLARO),
                 dict(a=(158,1396), b=(216,1396), como='pantalon', color=MARINO, zapato=(38,34,34), ancho=42, pie=(50,28), paso=44, suelo=1509, franja=CLARO)]),
    'paramedico': dict(
        lamina='gente-derecha', caja=(974, 1062, 1054), suelo=1169, tope=1136, sale=1, avance=11 * 4, huecos=[[(1028,1137),(1031,1134),(1037,1145),(1036,1150),(1028,1150)]],
        cuerpos=[([(1005,1069),(1015,1067),(1025,1072),(1031,1080),(1033,1090),(1036,1100),(1036,1110),(1033,1118),(1038,1126),(1040,1136),(1044,1142),(1045,1148),(1040,1150),(1036,1145),(1033,1138),(1028,1140),(1028,1146),(1010,1148),(994,1147),(990,1143),(987,1145),(983,1141),(984,1130),(985,1120),(987,1114),(984,1104),(985,1094),(990,1086),(994,1081),(996,1073)], [[(1036,1126),(1041,1146)],[(986,1122),(986,1142)]])],
        piernas=[dict(a=(1001,1142), b=(1019,1142), como='pantalon', color=MARINO, zapato=(70,64,62), ancho=16, pie=(18,11), paso=11)]),
}
EJE_ROJO = 1229  # el rojo de la camilla mira a la izquierda: se voltea (x pasa a ser 1229 - x) para que nadie vaya de espaldas
ROJO = [(610,1111),(625,1107),(645,1107),(660,1115),(672,1130),(678,1150),(680,1168),(690,1180),(698,1200),(700,1220),(698,1235),(695,1243),(701,1255),(702,1290),(702,1320),(701,1345),(700,1356),(690,1363),(670,1369),(645,1371),(625,1368),(600,1364),(584,1360),(574,1330),(570,1296),(563,1270),(566,1254),(560,1240),(553,1220),(552,1200),(556,1182),(565,1168),(556,1166),(554,1162),(566,1154),(580,1149),(582,1135),(592,1120)]
GUANTE = [(606,1333),(614,1329),(626,1328),(636,1332),(638,1342),(634,1352),(626,1360),(616,1360),(609,1354),(614,1346),(613,1340)]
NEUTROFILO = [(185,1118),(200,1118),(215,1121),(228,1130),(238,1145),(243,1160),(258,1168),(272,1175),(273,1180),(266,1186),(262,1186),(268,1198),(273,1212),(276,1228),(276,1242),(272,1255),(270,1268),(264,1278),(268,1290),(274,1303),(286,1318),(300,1331),(312,1341),(300,1346),(280,1350),(262,1349),(254,1342),(252,1352),(247,1360),(246,1368),(244,1374),(235,1376),(234,1384),(245,1393),(236,1398),(243,1403),(235,1406),(215,1411),(190,1413),(165,1410),(140,1405),(120,1395),(112,1388),(113,1370),(116,1345),(119,1320),(122,1300),(127,1290),(125,1280),(130,1277),(120,1268),(119,1258),(112,1243),(114,1232),(114,1220),(120,1212),(121,1200),(130,1192),(133,1182),(141,1176),(142,1165),(148,1145),(158,1132),(172,1122)]
COLCHON = [(273,1283),(278,1275),(288,1272),(287,1262),(295,1257),(310,1252),(322,1250),(323,1238),(330,1227),(342,1219),(356,1214),(372,1213),(388,1215),(402,1224),(412,1238),(418,1250),(420,1258),(430,1265),(438,1276),(455,1279),(470,1279),(490,1283),(505,1290),(515,1294),(530,1291),(545,1288),(560,1292),(570,1300),(585,1303),(597,1310),(603,1322),(603,1336),(609,1338),(612,1346),(608,1358),(580,1366),(552,1372),(548,1376),(538,1376),(490,1385),(450,1393),(442,1396),(430,1396),(400,1403),(350,1410),(338,1410),(300,1404),(250,1393),(236,1386),(235,1377),(244,1375),(248,1367),(247,1358),(253,1354),(275,1351),(300,1347),(312,1341),(300,1330),(288,1315),(278,1300)]


def camilla(l, im):
    """El neutrófilo empuja; el rojo, del otro lado, va junto al paciente mirando hacia delante. Las barras se dibujan."""
    caja = (540, 1100, 712, 1376)
    alfa, color = corta(im, ROJO, caja)
    r = Lienzo(*caja)
    r.pega(alfa, color.astype(np.float32))
    m = np.zeros(r.alfa.shape, np.uint8)
    cv2.fillPoly(m, [np.int32([r.punto(p) for p in ((540,1272), (563,1272), (567,1290), (571,1330), (580,1363), (540,1376))]) // 16], 1)
    r.alfa *= 1 - m
    # lo que la sábana le tapaba de la casaca y el guante, que va aparte
    r.llena([(568,1288),(576,1298),(590,1303),(602,1312),(608,1326),(640,1326),(642,1362),(600,1367),(582,1362),(572,1330)], MARINO)
    r.trazo([(565,1268),(569,1290),(573,1330),(582,1361),(604,1367)], TINTA, 4)
    r.trazo([(583,1349),(610,1355),(645,1356)], CLARO, 8)
    voltea = lambda v, ancho: cv2.warpAffine(v, np.float32([[-1, 0, (EJE_ROJO - 2 * caja[0]) * Z - 1 - (l.x0 - caja[0]) * Z], [0, 1, (caja[1] - l.y0) * Z]]), l.alfa.shape[::-1])
    l.pega(voltea(r.alfa, 0), voltea(r.color, 0))
    # el brazo que va a la baranda
    alfa, color = corta(im, NEUTROFILO, (l.x0, l.y0, 320, 1420))
    a, c = np.zeros_like(l.alfa), np.zeros_like(l.color)
    a[:alfa.shape[0], :alfa.shape[1]], c[:alfa.shape[0], :alfa.shape[1]] = alfa, color
    l.pega(a, c)
    ruedita(l, (252,1401), 11), ruedita(l, (341,1419), 13), ruedita(l, (468,1464), 13)
    l.barra([(330,1476),(455,1450),(535,1464)], 6)
    l.barra([(425,1400),(345,1478)], 6), l.barra([(392,1404),(470,1450)], 6)
    ruedita(l, (326,1501), 15), ruedita(l, (554,1489), 14), ruedita(l, (411,1522), 15)
    l.barra([(540,1378),(415,1498)], 7), l.barra([(430,1398),(552,1468)], 7)
    l.barra([(322,1480),(408,1504),(560,1467)], 7)
    x0, y0, x1, y1 = c = (228, 1200, 620, 1420)
    alfa, color = corta(im, COLCHON, c, [[(238,1382),(300,1398),(345,1404),(440,1390)],[(560,1366),(608,1350)]])
    m = np.float32([[1, 0, (x0 - l.x0) * Z], [0, 1, (y0 - l.y0) * Z]])
    l.pega(*(cv2.warpAffine(np.float32(v), m, l.alfa.shape[::-1]) for v in (alfa, color)))
    c = (600, 1320, 646, 1368)
    alfa, color = corta(im, GUANTE, c, dentro=3, fuera=3)
    m = np.float32([[-1, 0, (EJE_ROJO - c[0] - l.x0) * Z - 1], [0, 1, (c[1] - l.y0) * Z]])
    l.pega(*(cv2.warpAffine(np.float32(v), m, l.alfa.shape[::-1]) for v in (alfa, color)))


def ruedita(l, centro, r):
    x, y = centro
    l.elipse(centro, r * 0.92, r, TINTA), l.elipse(centro, r * 0.72, r * 0.8, (62, 56, 54)), l.elipse(centro, r * 0.3, r * 0.34, GRIS)
    l.barra([(x, y - r * 1.3), (x, y - r * 0.2)], 4)


def personajes(*cuales):
    for nombre in cuales or GRUPOS:
        g = GRUPOS[nombre]
        im = lee(g['lamina'])
        x0, y0, x1 = g['caja']
        y1 = y0 + round((g['suelo'] - y0) / 0.96)  # los pies, al 96 % del alto
        l = Lienzo(x0, y0, x1, y1)
        if nombre == 'camilla':
            camilla(l, im)
        if 'brazo' in g:
            l.trazo(g['brazo'], TINTA, 9), l.trazo(g['brazo'], (84, 112, 224), 5)
        for contorno, trazos in g.get('cuerpos', []):
            alfa, color = corta(im, contorno, (x0, y0, x1, y1), trazos)
            if 'calido' in g:
                zonas = np.zeros(alfa.shape, np.uint8)
                for q in g['calido']:
                    cv2.fillPoly(zonas, [np.int32([l.punto(p) for p in q]) // 16], 1)
                alfa = solo_calido(alfa, color, zonas)
            l.pega(alfa, color.astype(np.float32))
        fuera = np.zeros(l.alfa.shape, np.uint8)
        for h in g.get('huecos', []):
            cv2.fillPoly(fuera, [np.int32([l.punto(p) for p in h]) // 16], 1)
        if 'ruedas' in g:
            (cx, cy), rx, ry = g['ruedas']
            cv2.ellipse(fuera, ((cx - x0) * Z, (cy - y0) * Z), (rx * Z, ry * Z), 0, 0, 360, 1, -1)
        l.alfa *= 1 - fuera
        tope, sale = g['tope'], g['sale']
        kb = [guarda(nombre, baja(l.color, l.alfa, sale / Z))]
        tira = []
        for k in range(CUADROS):
            t, c = k / CUADROS, Lienzo(x0, tope, x1, y1)
            for i, p in enumerate(g['piernas']):
                p = {'suelo': g['suelo'], **p}
                sombra = np.zeros(c.alfa.shape, np.float32)
                medio, largo = (p['a'][0] + p['b'][0]) / 2, p['b'][0] - p['a'][0]
                cv2.ellipse(sombra, (int((medio - x0) * Z), int((p['suelo'] - 2 - tope) * Z)), (int((largo * 0.6 + p['paso']) * Z), int(6 * Z)), 0, 0, 360, 0.3, -1)
                c.pega(suave(sombra, 2.5 * Z), np.float32((40, 24, 24)))
                if nombre == 'muletas':
                    muletas(c, im, t)
                for lado, cadera in enumerate((p['b'], p['a'])):  # primero la de atrás
                    # los pies se cruzan bajo el cuerpo
                    cadera = (cadera[0] * 0.65 + medio * 0.35, cadera[1])
                    q = {**p, 'color': tuple(v * (0.8, 1)[lado] for v in p['color'])}
                    globals()[p['como']](c, cadera, (t * p.get('ritmo', 1) + lado * 0.5 + i * 0.25) % 1, q)
            if 'ruedas' in g:
                rueda(c, *g['ruedas'], giro=t * 160)  # cuatro rayos por ciclo: vuelve a empezar igual
            tira.append(baja(c.color, c.alfa, sale / Z))
        kb.append(guarda(f'{nombre}-pasos', np.hstack(tira)))
        print(f"{nombre}: [{x1 - x0}, {y1 - y0}, {tope - y0}, {g['avance']}]", kb, 'KB')


YESO = [(735,1184),(752,1184),(757,1203),(764,1204),(768,1229),(778,1232),(782,1240),(778,1247),(770,1250),(755,1252),(749,1246),(745,1228),(740,1212),(743,1205),(738,1192)]


def muletas(l, im, t):
    """Apoya las dos muletas y el yeso; luego, el pie sano."""
    muleta(l, (770,1128), (786,1240), t, 20), muleta(l, (722,1128), (704,1248), t, 20)
    fideo(l, (727,1180), (t + 0.5) % 1, dict(color=ORO, ancho=15, paso=20, suelo=1246))
    x, alza, _ = zancada(t, 20, 8)
    c = (728, 1176, 790, 1260)
    alfa, color = corta(im, YESO, c, dentro=3, fuera=3)
    m = cv2.getRotationMatrix2D(((746 - c[0]) * Z, (1182 - c[1]) * Z), np.degrees(np.arctan2(x, 62)), 1)
    m[:, 2] += ((c[0] - l.x0) * Z, (c[1] - l.y0 - alza) * Z)
    l.pega(*(cv2.warpAffine(np.float32(v), m, l.alfa.shape[::-1], flags=cv2.INTER_LINEAR) for v in (alfa, color)))


# Los que conversan lejos y la ambulancia: (lámina, contorno, a qué parte del tamaño se guarda)
SUELTOS = {
    'bata': ('gente-ambulancia', [(498,1088),(508,1088),(518,1094),(519,1106),(514,1114),(519,1122),(523,1138),(524,1144),(522,1151),(516,1150),(518,1168),(514,1170),(516,1183),(521,1187),(518,1189),(506,1189),(505,1180),(502,1172),(499,1170),(498,1182),(501,1186),(498,1189),(487,1188),(488,1170),(484,1166),(482,1146),(480,1144),(483,1130),(488,1118),(495,1113),(491,1104),(492,1095)], 1),
    'bata-ella': ('gente-ambulancia', [(600,1089),(612,1089),(620,1096),(621,1110),(617,1116),(621,1126),(625,1142),(620,1146),(620,1160),(614,1162),(613,1178),(601,1179),(599,1162),(596,1160),(596,1145),(594,1140),(598,1122),(602,1115),(595,1110),(594,1100),(596,1093)], 1),
    'bata-el': ('gente-ambulancia', [(645,1086),(654,1089),(657,1097),(656,1106),(652,1112),(658,1118),(662,1130),(664,1143),(662,1151),(658,1150),(658,1160),(655,1163),(655,1178),(640,1179),(632,1178),(636,1172),(634,1160),(634,1150),(630,1150),(630,1142),(632,1128),(637,1114),(640,1111),(636,1104),(634,1096),(638,1089)], 1),
    'celeste': ('gente-derecha', [(710,1090),(720,1095),(726,1107),(722,1116),(716,1121),(719,1132),(714,1133),(714,1144),(706,1144),(705,1134),(702,1130),(698,1132),(698,1127),(704,1121),(697,1115),(694,1106),(697,1096)], 1),
    'ambulancia': ('hospital-ambulancia', [(841,1041),(950,1037),(1078,1043),(1079,1105),(1080,1165),(1082,1172),(1046,1177),(1043,1188),(1036,1197),(1026,1199),(1012,1197),(1003,1190),(1000,1183),(965,1184),(962,1188),(950,1193),(930,1193),(922,1186),(903,1185),(900,1194),(893,1204),(882,1209),(870,1206),(862,1198),(859,1191),(820,1189),(816,1196),(806,1202),(790,1201),(782,1194),(777,1185),(764,1181),(762,1172),(763,1164),(767,1160),(766,1150),(766,1138),(770,1126),(785,1120),(798,1114),(799,1102),(806,1098),(812,1100),(822,1085),(835,1075),(841,1072)], 0.9),
}


def sueltos():
    for nombre, (lamina, contorno, sale) in SUELTOS.items():
        p = np.array(contorno)
        (x0, y0), (x1, y1) = p.min(0) - 5, p.max(0) + 5
        alfa, color = corta(lee(lamina), contorno, (x0, y0, x1, y1), dentro=3, fuera=3)
        if nombre == 'ambulancia':  # mira a la derecha, como todos
            alfa, color = alfa[:, ::-1], color[:, ::-1]
        print(f'{nombre}: [{x1 - x0}, {y1 - y0}]', guarda(nombre, baja(color, alfa, sale / Z)), 'KB')


# Lo que tapa a la gente, de la lámina vacía: contornos a mano arriba; abajo, recto donde nadie pasa por detrás
DELANTE = {
    'letrero': [[(371,660),(380,658),(410,660),(425,648),(445,638),(475,632),(505,635),(530,645),(552,660),(584,659),(584,668),(580,672),(581,734),(586,730),(585,718),(590,712),(598,706),(610,712),(622,717),(630,712),(638,713),(645,722),(652,735),(656,748),(366,748),(367,740),(376,738),(374,668)]],
    'farol': [[(667,540),(677,540),(677,670),(682,676),(680,690),(681,715),(684,733),(688,743),(655,743),(660,733),(663,715),(664,690),(662,676),(667,670)]],
    'banca': [[(691,700),(697,698),(765,711),(770,712),(774,720),(776,732),(790,733),(803,730),(812,735),(814,748),(701,748),(698,735)]],
    'isla': [
        [(1339,694),(1340,687),(1346,683),(1361,681),(1366,674),(1372,670),(1381,668),(1390,671),(1398,674),(1412,667),(1426,671),(1450,671),(1462,666),(1476,669),(1490,665),(1505,672),(1520,665),(1535,671),(1552,667),(1572,672),(1582,679),(1598,682),(1606,688),(1604,696),(1602,714),(1341,714)],
        [(1435,560),(1441,560),(1442,648),(1445,656),(1445,674),(1431,674),(1432,656),(1435,648)],
        [(1179,668),(1182,664),(1193,664),(1196,668),(1196,712),(1179,712)]],
    'muro': [[(1602,815),(1602,803),(1612,796),(1630,788),(1660,782),(1700,778),(1760,773),(1862,761),(1868,757),(1877,757),(1882,752),(1887,744),(1893,749),(1897,753),(1903,747),(1908,752),(1916,757),(1921,765),(1927,769),(1934,762),(1942,752),(1950,748),(1950,740),(1956,737),(1962,739),(1964,731),(1972,730),(1980,738),(1988,735),(1993,742),(2003,742),(2003,870),(1602,870)]],
}


def sin_ambulancia(im):
    """Pinta lo que la ambulancia tapa: muro, ventanas, arbustos, columnas, vereda y calle."""
    f = im.copy()
    pon = lambda x0, y0, x1, y1, trozo: f.__setitem__((slice(y0, y1), slice(x0, x1)), trozo)
    tono = lambda x, y, r=2: np.median(im[y - r:y + r + 1, x - r:x + r + 1].reshape(-1, 3), 0)
    def llena(q, color):
        g = cv2.fillPoly(np.zeros((h * Z, w * Z), np.uint8), [np.int32((np.array(q) - (X0, Y0)) * Z)], 1)
        a = cv2.resize(g.astype(np.float32), (w, h), interpolation=cv2.INTER_AREA)[..., None]
        f[Y0:Y0 + h, X0:X0 + w] = f[Y0:Y0 + h, X0:X0 + w] * (1 - a) + np.float32(color) * a
    X0, Y0, w, h = 1190, 560, 230, 130
    sombra, sol = tono(1222, 600), tono(1310, 580, 1)
    llena([(1213,580),(1322,580),(1322,650),(1213,650)], sombra)
    llena([(1318,576),(1396,576),(1396,650),(1318,650)], sol)
    llena([(1298,583),(1318,574),(1318,650),(1268,650),(1268,598)], sol)  # la luz entra en diagonal
    ventana = im[585:628, 1169:1198]
    pon(1230, 585, 1259, 628, ventana), pon(1332, 585, 1361, 628, ventana)
    pon(1372, 600, 1396, 626, cv2.flip(im[600:626, 1397:1421], 1))  # la ventana larga de la derecha llega hasta la columna
    # arbustos, como los de los lados
    izq, der = im[624:646, 1161:1202], im[626:654, 1398:1428]
    verde = lambda t: cv2.GaussianBlur(cv2.dilate((t[..., 1].astype(int) > t[..., 2].astype(int) + 4).astype(np.uint8), np.ones((3, 3), np.uint8)) * 1.0, (0, 0), 0.6)[..., None]
    for i, x in enumerate(range(1213, 1318, 41)):
        t = (izq, cv2.flip(izq, 1))[i % 2][:, :max(0, min(41, 1318 - x))]
        pon(x, 624, x + t.shape[1], 646, f[624:646, x:x + t.shape[1]] * (1 - verde(t)) + t * verde(t))
    for i, x in enumerate(range(1318, 1398, 30)):
        t = (cv2.flip(der, 1), der)[i % 2][:, :min(30, 1398 - x)]
        pon(x, 626, x + t.shape[1], 654, f[626:654, x:x + t.shape[1]] * (1 - verde(t)) + t * verde(t))
    # el murito, la vereda y la calle van de lado a lado, subiendo un poco hacia la derecha
    for x in range(1213, 1398):
        t = (x - 1213) / 185
        y = np.arange(644, 690)
        a = im[np.clip(y + round(12 * t), 0, 1124), 1199 if y[0] > 700 else 1200]
        b = im[np.clip(y - round(0 * t), 0, 1124), 1400]
        f[y, x] = a * (1 - t) + b * t
    for x, ancho, base in ((1256, 12, 660), (1316, 11, 657), (1361, 10, 655)):  # las columnas bajan hasta la vereda
        pon(x, 581, x + ancho, base, np.repeat(im[578:581, x:x + ancho].mean(0, keepdims=True), base - 581, 0))
        cv2.line(f, (x, base), (x + ancho - 1, base), TINTA, 1, cv2.LINE_AA)
    q = np.int32([(1240,612),(1262,583),(1398,582),(1399,656),(1405,658),(1405,665),(1374,667),(1366,672),(1361,680),(1342,683),(1300,686),(1230,685),(1194,679),(1190,672),(1212,664),(1216,650),(1219,634),(1238,622)])
    m = suave(cv2.dilate(cv2.fillPoly(np.zeros(im.shape[:2], np.uint8), [q], 1), np.ones((3, 3), np.uint8)), 0.8)[..., None]
    return (im * (1 - m) + f * m).clip(0, 255).astype(np.uint8)


def cielo_de(im):
    """Lo que se ve del cielo, también entre las hojas: celeste o blanquecino y sin líneas."""
    f = im.astype(np.float32)
    borde = np.max([abs(cv2.Sobel(f[..., i], cv2.CV_32F, 1, 0)) + abs(cv2.Sobel(f[..., i], cv2.CV_32F, 0, 1)) for i in range(3)], 0)
    b, g, r = f[..., 0], f[..., 1], f[..., 2]
    posible = ((b > r - 3) | ((b > r - 10) & (g > 234))) & (b >= g - 18) & (g > 178) & (borde < 130)
    posible[520:] = False
    _, zonas = cv2.connectedComponents(posible.astype(np.uint8), connectivity=4)
    semillas = [zonas[y, x] for x, y in ((700, 40), (1100, 150), (1500, 150), (300, 330), (1700, 330), (1920, 440))]
    m = np.isin(zonas, [z for z in semillas if z])
    hueco = posible & (b > g + 2)  # los huecos del follaje
    hueco[:, 520:1450] = False
    hueco[330:] = False
    n, zonas, datos, _ = cv2.connectedComponentsWithStats(hueco.astype(np.uint8), connectivity=4)
    m |= np.isin(zonas, [i for i in range(1, n) if datos[i, 4] > 30])
    n, zonas, datos, _ = cv2.connectedComponentsWithStats((~m).astype(np.uint8), connectivity=4)
    return (m | np.isin(zonas, [i for i in range(1, n) if datos[i, 4] < 60])).astype(np.uint8)


def escenario():
    im = lee('hospital')
    for nombre, contornos in DELANTE.items():
        p = np.vstack([np.array(c) for c in contornos])
        (x0, y0), (x1, y1) = p.min(0) - 2, p.max(0) + 2
        x1 = min(x1, 2000)
        alfa = 0
        for c in contornos:
            a, g = corta(im, c, (x0, y0, x1, y1), dentro=2, fuera=2)
            alfa = np.maximum(alfa, a)
        print(f"['{nombre}', {x0}, {y0}, {x1 - x0}, {y1 - y0}],", guarda(nombre, baja(g, alfa)), 'KB')
    im = sin_ambulancia(im)
    m = cielo_de(im)
    ancha = cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3)))
    alfa = 1 - np.clip(suave(ancha, 0.8), 0, 1)
    print('escena', guarda('escena', np.dstack([im, (alfa * 255).astype(np.uint8)]), 80), 'KB')
    alto, lados = 520, 200  # de más a cada lado, para que se corra
    adentro = cv2.erode(m * (im[..., 1] > 205), np.ones((7, 7), np.uint8))[:alto]
    c = cv2.copyMakeBorder(im[:alto], 0, 0, lados, lados, cv2.BORDER_REPLICATE)
    c = rellena(c, cv2.copyMakeBorder(1 - adentro, 0, 0, lados, lados, cv2.BORDER_CONSTANT, value=1))
    c = cv2.resize(c, None, fx=0.6, fy=0.6, interpolation=cv2.INTER_AREA).clip(0, 255).astype(np.uint8)
    print('cielo', guarda('cielo', c, 84), 'KB')


if __name__ == '__main__':
    os.makedirs(campus.SAL, exist_ok=True)
    partes = sys.argv[1:]
    if partes and partes[0] in GRUPOS:
        personajes(*partes)
    else:
        for parte in partes or ['personajes', 'sueltos', 'escenario']:
            globals()[parte]()
