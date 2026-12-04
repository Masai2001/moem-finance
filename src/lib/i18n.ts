import type { Side, TxType, Unit } from './types.ts'

export type Lang = 'en' | 'es'

const rows = [
  ['nav.home', 'Home', 'Inicio'],
  ['nav.analysis', 'Analysis', 'Análisis'],
  ['nav.budgets', 'Budget', 'Presupuesto'],
  ['nav.more', 'More', 'Más'],
  ['nav.main', 'Main', 'Principal'],
  ['nav.add', 'Add transaction', 'Registrar movimiento'],
  ['app.name', 'MOEM Finance', 'MOEM Finance'],
  ['app.failed', 'Something went wrong', 'Algo falló'],
  ['app.failedBody', 'Reload MOEM Finance. Your data is still on this phone.', 'Recarga MOEM Finance. Tus datos siguen en este teléfono.'],
  ['app.reload', 'Reload', 'Recargar'],
  ['app.opening', 'Opening…', 'Abriendo…'],
  ['app.bootError', 'Could not open data in this browser. If you are in a private tab, open a normal one.', 'No pude abrir los datos de este navegador. Si estás en modo privado, ábrela en una pestaña normal.'],
  ['app.notReady', 'MOEM Finance is not ready yet', 'MOEM Finance todavía no está lista'],
  ['lang.choose', 'Language', 'Idioma'],
  ['lang.hint', 'You can change this later in Settings.', 'Puedes cambiarlo después en Ajustes.'],
  ['lang.settings', 'You can change this anytime.', 'Puedes cambiarlo cuando quieras.'],
  ['lang.label', 'Language', 'Idioma'],
  ['side.personal', 'Personal', 'Personal'],
  ['side.business', 'Business', 'Negocio'],
  ['side.label', 'Side', 'Lado'],
  ['side.both', 'Personal and Business', 'Personal y Negocio'],
  ['period.day', 'Day', 'Día'],
  ['period.week', 'Week', 'Semana'],
  ['period.month', 'Month', 'Mes'],
  ['period.range', 'Range', 'Rango'],
  ['period.label', 'Period', 'Periodo'],
  ['period.prev', 'Previous period', 'Periodo anterior'],
  ['period.next', 'Next period', 'Periodo siguiente'],
  ['period.today', 'Today', 'Hoy'],
  ['period.goToday', 'Go to today', 'Ir a hoy'],
  ['period.from', 'From', 'Desde'],
  ['period.to', 'To', 'Hasta'],
  ['period.weekTitle', 'Week', 'Semana'],
  ['period.rangeTitle', 'Range', 'Periodo'],
  ['home.filters', 'Filters', 'Filtros'],
  ['home.summary', 'Summary', 'Resumen'],
  ['home.income', 'Income', 'Ingresos'],
  ['home.expense', 'Expenses', 'Gastos'],
  ['home.balance', 'Balance', 'Balance'],
  ['home.grand', 'Overall: income {income} · expenses {expense} · balance {balance}', 'Total general: ingresos {income} · gastos {expense} · balance {balance}'],
  ['home.search', 'Search merchant, note or account', 'Buscar comercio, nota o cuenta'],
  ['home.searchHint', 'Search looks through every month.', 'La búsqueda mira todos los meses.'],
  ['home.missingCount', '{count} missing proof', '{count} sin comprobante'],
  ['home.onlyMissing', 'Only missing photos', 'Solo faltan fotos'],
  ['home.back', 'Back', 'Volver'],
  ['home.noSide', 'No {side} transactions yet.', 'Todavía no hay movimientos de {side}.'],
  ['home.emptyTitle', 'Nothing recorded', 'Nada registrado'],
  ['home.emptyBody', 'Tap + and start with a photo of the receipt, ticket or screenshot.', 'Toca + y empieza por la foto del recibo, ticket o captura.'],
  ['home.nonePeriod', 'Nothing in this period.', 'Nada en este periodo.'],
  ['home.unnamed', 'No name', 'Sin nombre'],
  ['home.noProof', 'No proof', 'Sin comprobante'],
  ['home.onePhoto', '1 photo', '1 foto'],
  ['home.photos', '{count} photos', '{count} fotos'],
  ['filters.title', 'Filters', 'Filtros'],
  ['filters.type', 'Type', 'Tipo'],
  ['filters.all', 'All', 'Todos'],
  ['filters.expenses', 'Expenses', 'Gastos'],
  ['filters.income', 'Income', 'Ingresos'],
  ['filters.category', 'Category', 'Categoría'],
  ['filters.allCategories', 'All', 'Todas'],
  ['filters.account', 'Account', 'Cuenta'],
  ['filters.allAccounts', 'All', 'Todas'],
  ['filters.proof', 'Proof', 'Comprobante'],
  ['filters.withPhoto', 'With photo', 'Con foto'],
  ['filters.clear', 'Clear', 'Limpiar'],
  ['form.edit', 'Edit', 'Editar'],
  ['form.new', 'New', 'Nuevo'],
  ['form.movement', 'Transaction', 'Movimiento'],
  ['form.register', 'Add', 'Registrar'],
  ['form.proof', 'Proof', 'Comprobante'],
  ['form.proofHint', 'Receipt, ticket or Zelle screenshot.', 'Recibo, ticket o captura de Zelle.'],
  ['form.camera', 'Take photo', 'Tomar foto'],
  ['form.gallery', 'Upload screenshot', 'Subir captura'],
  ['form.removePhoto', 'Remove photo', 'Quitar foto'],
  ['form.proofAlt', 'Proof', 'Comprobante'],
  ['form.readText', 'Text read', 'Texto leído'],
  ['form.type', 'Type', 'Tipo'],
  ['form.expense', 'Expense', 'Gasto'],
  ['form.income', 'Income', 'Ingreso'],
  ['form.merchant', 'Merchant or description', 'Comercio o descripción'],
  ['form.merchantPh', 'Home Depot, client, Zelle…', 'Home Depot, cliente, Zelle…'],
  ['form.unit', 'Business unit', 'Unidad del negocio'],
  ['form.category', 'Category', 'Categoría'],
  ['form.remember', 'This will be remembered next time.', 'Se recordará para la próxima vez.'],
  ['form.suggested', 'Suggested by “{pattern}”.', 'Sugerida por “{pattern}”.'],
  ['form.date', 'Date', 'Fecha'],
  ['form.account', 'Account', 'Cuenta'],
  ['form.accountPh', 'Citi, Zelle…', 'Citi, Zelle…'],
  ['form.notes', 'Notes', 'Notas'],
  ['form.notesPh', 'Optional', 'Opcional'],
  ['form.amountError', 'Enter an amount greater than zero.', 'Escribe un monto mayor que cero.'],
  ['form.checkFields', 'Check category, side and date.', 'Revisa categoría, lado y fecha.'],
  ['form.saving', 'Saving…', 'Guardando…'],
  ['form.saveChanges', 'Save changes', 'Guardar cambios'],
  ['form.saveExpense', 'Save expense', 'Guardar gasto'],
  ['form.saveIncome', 'Save income', 'Guardar ingreso'],
  ['form.noPhotoHint', 'Without a photo it is marked No proof.', 'Sin foto queda marcado como Sin comprobante.'],
  ['form.missingTitle', 'No proof', 'Sin comprobante'],
  ['form.saveWithout', 'Save without proof', 'Guardar sin comprobante'],
  ['form.backToPhoto', 'Back to the photo', 'Volver a la foto'],
  ['form.missingBody', 'This transaction will be marked No proof. You can add the photo later.', 'Este movimiento se guardará marcado como Sin comprobante. Puedes añadir la foto después.'],
  ['form.savedExpense', 'Expense saved', 'Gasto guardado'],
  ['form.savedIncome', 'Income saved', 'Ingreso guardado'],
  ['form.savedEdit', 'Changes saved', 'Cambios guardados'],
  ['form.notFound', 'Could not find that transaction.', 'No encontré ese movimiento.'],
  ['form.maxPhotos', 'Up to 8 photos per transaction.', 'Máximo 8 fotos por movimiento.'],
  ['form.badImage', 'Could not use that image. Try JPG or PNG.', 'No pude usar esa imagen. Prueba con JPG o PNG.'],
  ['ocr.review', 'Check what I read. You can fix it.', 'Revisa lo que leí. Puedes corregirlo.'],
  ['ocr.miss', 'I did not find a clear amount or date. Type them.', 'No encontré monto ni fecha claros. Escríbelos.'],
  ['ocr.fail', 'I could not read the photo. Type the details.', 'No pude leer la foto. Escribe los datos.'],
  ['ocr.preparing', 'Preparing reader…', 'Preparando lectura…'],
  ['ocr.reading', 'Reading proof…', 'Leyendo comprobante…'],
  ['ocr.readingPct', 'Reading proof… {pct}%', 'Leyendo comprobante… {pct}%'],
  ['common.cancel', 'Cancel', 'Cancelar'],
  ['common.close', 'Close', 'Cerrar'],
  ['common.wait', 'Wait…', 'Espera…'],
  ['common.back', 'Back', 'Volver'],
  ['common.delete', 'Delete', 'Eliminar'],
  ['common.save', 'Save', 'Guardar'],
  ['detail.notFound', 'Could not find that transaction.', 'No encontré ese movimiento.'],
  ['detail.maxPhotos', 'Up to 8 photos.', 'Máximo 8 fotos.'],
  ['detail.badImage', 'Could not use that image.', 'No pude usar esa imagen.'],
  ['detail.proofAlt', 'Proof {n}', 'Comprobante {n}'],
  ['detail.edit', 'Edit', 'Editar'],
  ['detail.delete', 'Delete', 'Eliminar'],
  ['detail.deleteTitle', 'Delete transaction', 'Eliminar movimiento'],
  ['detail.deleted', 'Transaction deleted', 'Movimiento eliminado'],
  ['detail.deleteBody', 'The transaction and its photos are removed from this phone.', 'Se elimina el movimiento y sus fotos de este teléfono.'],
  ['detail.prev', 'Previous', 'Anterior'],
  ['detail.next', 'Next', 'Siguiente'],
  ['detail.close', 'Close', 'Cerrar'],
  ['chart.empty', 'No transactions for the chart.', 'Sin movimientos para la gráfica.'],
  ['chart.expenses', 'Expenses', 'Gastos'],
  ['chart.income', 'Income', 'Ingresos'],
  ['chart.point', '{label}: income {income}, expenses {expense}', '{label}: ingresos {income}, gastos {expense}'],
  ['trend.base', 'Trend', 'Tendencia'],
  ['trend.sevenDays', 'Last 7 days', 'Últimos 7 días'],
  ['trend.byDay', 'By day', 'Por día'],
  ['trend.byWeek', 'By week', 'Por semana'],
  ['trend.byMonth', 'By month', 'Por mes'],
  ['trend.sixMonths', 'Last 6 months', 'Últimos 6 meses'],
  ['analysis.eyebrow', 'Analysis', 'Análisis'],
  ['analysis.compare', 'Compare', 'Comparar'],
  ['analysis.comparing', 'Comparing', 'Viendo comparación'],
  ['analysis.vs', 'Against the previous period: income {income}; expenses {expense}.', 'Contra el periodo anterior: ingresos {income}; gastos {expense}.'],
  ['analysis.same', 'same as before', 'igual que antes'],
  ['analysis.noBase', 'no earlier baseline', 'sin base anterior'],
  ['analysis.more', 'more {money} ({pct}%)', 'más {money} ({pct}%)'],
  ['analysis.less', 'less {money} ({pct}%)', 'menos {money} ({pct}%)'],
  ['analysis.pnl', 'Business result', 'Resultado del negocio'],
  ['analysis.pnlHint', 'Income minus expenses, by unit. Useful for taxes.', 'Ingresos menos gastos, por unidad. Sirve para los impuestos.'],
  ['analysis.noUnits', 'No business units.', 'Sin unidades de negocio.'],
  ['analysis.byCategory', 'Expenses by category', 'Gastos por categoría'],
  ['analysis.noExpenses', 'No expenses in this period.', 'Sin gastos en este periodo.'],
  ['analysis.byIncome', 'Income by category', 'Ingresos por categoría'],
  ['analysis.noIncome', 'No income.', 'Sin ingresos.'],
  ['analysis.merchants', 'Merchants', 'Comercios'],
  ['analysis.noMerchants', 'No expenses to rank.', 'Sin gastos para ordenar.'],
  ['analysis.csvSide', 'CSV this side', 'CSV este lado'],
  ['analysis.csvBoth', 'CSV both', 'CSV ambos'],
  ['analysis.pdfSide', 'PDF this side', 'PDF este lado'],
  ['analysis.pdfBoth', 'PDF both', 'PDF ambos'],
  ['analysis.csvReady', 'CSV ready to share.', 'CSV listo para compartir.'],
  ['analysis.noSpend', 'No expenses.', 'Sin gastos.'],
  ['analysis.profitLine', '{name}: {money}', '{name}: {money}'],
  ['report.eyebrow', 'Report', 'Informe'],
  ['report.print', 'Print or save PDF', 'Imprimir o guardar PDF'],
  ['report.printHint', 'On the phone choose the printer “Save as PDF”.', 'En el teléfono elige la impresora “Guardar como PDF”.'],
  ['report.who', 'MOEM Finance · Masai Estanga', 'MOEM Finance · Masai Estanga'],
  ['report.count', '{count} transactions', '{count} movimientos'],
  ['report.pnl', 'Result by business', 'Resultado por negocio'],
  ['report.personalSpend', 'Personal expenses {money}', 'Gastos personales {money}'],
  ['report.byCategory', 'By category', 'Por categoría'],
  ['report.category', 'Category', 'Categoría'],
  ['report.amount', 'Amount', 'Monto'],
  ['report.incomeTag', '{name} (income)', '{name} (ingreso)'],
  ['report.transactions', 'Transactions', 'Movimientos'],
  ['report.date', 'Date', 'Fecha'],
  ['report.detail', 'Detail', 'Detalle'],
  ['report.noProof', 'No proof', 'Sin comprobante'],
  ['budgets.eyebrow', 'Spending cap', 'Tope de gasto'],
  ['budgets.title', 'Budget', 'Presupuesto'],
  ['budgets.prev', 'Previous month', 'Mes anterior'],
  ['budgets.next', 'Next month', 'Mes siguiente'],
  ['budgets.hint', 'Optional. The cap is per category, in dollars.', 'Opcional. El tope es por categoría, en dólares.'],
  ['budgets.invalid', 'That cap is not a valid amount.', 'Ese tope no es un monto válido.'],
  ['budgets.over', 'Over by {money}', 'Te pasaste por {money}'],
  ['budgets.left', '{money} left', 'Quedan {money}'],
  ['budgets.none', 'No cap', 'Sin tope'],
  ['budgets.cap', 'Cap for the month', 'Tope del mes'],
  ['settings.local', 'Everything stays on this phone. No account.', 'Todo queda en este teléfono. Sin cuenta.'],
  ['settings.appearance', 'Appearance', 'Apariencia'],
  ['settings.light', 'Light', 'Claro'],
  ['settings.dark', 'Dark', 'Oscuro'],
  ['settings.system', 'System', 'Sistema'],
  ['settings.units', 'Business units', 'Unidades de negocio'],
  ['settings.rules', 'Rules and categories', 'Reglas y categorías'],
  ['settings.backup', 'Backup', 'Respaldo'],
  ['settings.install', 'Install', 'Instalar'],
  ['settings.installed', 'MOEM Finance is on your home screen.', 'MOEM Finance está en la pantalla de inicio.'],
  ['settings.installBtn', 'Install MOEM Finance', 'Instalar MOEM Finance'],
  ['settings.ios', 'On iPhone or iPad: Share, then Add to Home Screen.', 'En iPhone o iPad: botón Compartir, luego Agregar a inicio.'],
  ['settings.android', 'On Android: Chrome menu, Install app or Add to Home screen.', 'En Android: menú de Chrome, Instalar aplicación o Agregar a pantalla principal.'],
  ['settings.demo', 'Sample data', 'Datos de ejemplo'],
  ['settings.demoHint', 'Fictional transactions to try lists, charts and photos. They are not your data.', 'Movimientos ficticios para probar listas, gráficas y fotos. No son tus datos.'],
  ['settings.using', 'Using {size} on this phone. ', 'Usando {size} en este teléfono. '],
  ['settings.persisted', 'The browser promised not to delete the data.', 'El navegador prometió no borrar los datos.'],
  ['settings.backupHint', 'Export a backup from time to time.', 'Exporta un respaldo de vez en cuando.'],
  ['settings.clear', 'Delete transactions', 'Borrar movimientos'],
  ['settings.clearTitle', 'Delete data', 'Borrar datos'],
  ['settings.clearConfirm', 'Delete everything', 'Borrar todo'],
  ['settings.clearBody', 'Transactions, photos and budgets on this phone are deleted. Units and rules stay. Export a backup first if you will need it.', 'Se borran movimientos, fotos y presupuestos de este teléfono. Las unidades y las reglas se quedan. Exporta un respaldo antes si lo vas a necesitar.'],
  ['demo.button', 'Load sample data', 'Cargar datos de ejemplo'],
  ['demo.title', 'Sample data', 'Datos de ejemplo'],
  ['demo.confirm', 'Load samples', 'Cargar ejemplos'],
  ['demo.body', 'Fictional transactions from several months are added, with generated photos. They do not replace what you already recorded. Loading them again only replaces the previous samples.', 'Se agregan movimientos ficticios de varios meses, con fotos generadas. No reemplazan lo que ya registraste. Si los cargas otra vez, solo se sustituyen los ejemplos anteriores.'],
  ['demo.ready', '{count} sample transactions are ready.', 'Listos {count} movimientos de ejemplo.'],
  ['demo.fail', 'Could not create the sample data.', 'No pude crear los datos de ejemplo.'],
  ['units.eyebrow', 'Businesses', 'Negocios'],
  ['units.title', 'Units', 'Unidades'],
  ['units.intro', 'Business side units: Handyman (Moem Fix Pro / Angi) and TikTok Agency. You can rename them or add another.', 'Unidades del lado Negocio: Handyman (Moem Fix Pro / Angi) y TikTok Agency. Puedes renombrar o agregar otra.'],
  ['units.archivedHint', 'Archived units stay in the history.', 'Las archivadas siguen en el historial.'],
  ['units.new', 'New unit', 'Nueva unidad'],
  ['units.namePh', 'Name', 'Nombre'],
  ['units.shortPh', 'Short name', 'Nombre corto'],
  ['units.add', 'Add business unit', 'Agregar unidad de negocio'],
  ['units.needName', 'Enter the name and a short one.', 'Escribe el nombre y uno corto.'],
  ['units.added', 'Unit added', 'Unidad agregada'],
  ['units.keepOne', 'Leave at least one unit active.', 'Deja al menos una unidad activa.'],
  ['units.archived', 'Archived', 'Archivada'],
  ['units.name', 'Name', 'Nombre'],
  ['units.short', 'Short name', 'Nombre corto'],
  ['units.updated', 'Name updated', 'Nombre actualizado'],
  ['units.reactivate', 'Restore', 'Reactivar'],
  ['units.archive', 'Archive', 'Archivar'],
  ['rules.eyebrow', 'Automatic', 'Automático'],
  ['rules.title', 'Rules', 'Reglas'],
  ['rules.intro', 'If the merchant contains the text, MOEM Finance picks that category. If you correct it when saving, next time it uses what you chose.', 'Si el comercio contiene el texto, MOEM Finance elige esa categoría. Si la corriges al guardar, la próxima vez manda lo que elegiste.'],
  ['rules.text', 'Text', 'Texto'],
  ['rules.when', 'When it is', 'Cuando es'],
  ['rules.either', 'Expense or income', 'Gasto o ingreso'],
  ['rules.unit', 'Unit', 'Unidad'],
  ['rules.anyUnit', 'Do not change unit', 'No cambiar unidad'],
  ['rules.anyUnitShort', 'Any unit', 'Cualquier unidad'],
  ['rules.update', 'Update rule', 'Actualizar regla'],
  ['rules.add', 'Add rule', 'Agregar regla'],
  ['rules.original', 'Built-in', 'Original'],
  ['rules.yours', 'Yours', 'Tuya'],
  ['rules.edit', 'Edit', 'Editar'],
  ['rules.delete', 'Delete', 'Borrar'],
  ['rules.saved', 'Rule saved', 'Regla guardada'],
  ['rules.short', 'Type at least 2 letters.', 'Escribe al menos 2 letras.'],
  ['rules.restore', 'Restore built-in rules', 'Restaurar reglas originales'],
  ['rules.restored', 'Built-in rules restored', 'Reglas originales restauradas'],
  ['rules.restoreHint', 'This does not delete what MOEM Finance learned or rules you added.', 'No borra lo que MOEM Finance aprendió ni las reglas que agregaste.'],
  ['rules.learned', 'Learned', 'Aprendidas'],
  ['rules.noneLearned', 'You have not corrected one yet.', 'Todavía no corregiste ninguna.'],
  ['rules.forget', 'Forget', 'Olvidar'],
  ['rules.newCategory', 'New category', 'Nueva categoría'],
  ['rules.both', 'Both', 'Ambos'],
  ['rules.addCategory', 'Add category', 'Agregar categoría'],
  ['rules.categoryAdded', 'Category added', 'Categoría agregada'],
  ['backup.eyebrow', 'This phone', 'Este teléfono'],
  ['backup.title', 'Backup', 'Respaldo'],
  ['backup.body', 'The ZIP holds transactions, rules, units and photos. Keep it in Drive or Files. Without that file, deleting the app deletes everything.', 'El ZIP trae movimientos, reglas, unidades y fotos. Guárdalo en Drive o en Archivos. Sin ese archivo, si borras la app se pierde todo.'],
  ['backup.full', 'Full backup', 'Respaldo completo'],
  ['backup.working', 'Creating ZIP…', 'Creando ZIP…'],
  ['backup.onlySide', 'Only {side}', 'Solo {side}'],
  ['backup.saveZip', 'Save ZIP', 'Guardar ZIP'],
  ['backup.ready', 'Backup ready to share.', 'Respaldo listo para compartir.'],
  ['backup.fail', 'Could not create the backup.', 'No pude crear el respaldo.'],
  ['backup.import', 'Import backup', 'Importar respaldo'],
  ['backup.replaceTitle', 'Replace data', 'Reemplazar datos'],
  ['backup.replace', 'Replace everything', 'Reemplazar todo'],
  ['backup.replaceBody', 'This replaces everything on this phone, including photos.', 'Esto reemplaza todo lo que hay en este teléfono, incluidas las fotos.'],
  ['backup.done', 'Done: {transactions} transactions and {photos} photos.', 'Listo: {transactions} movimientos y {photos} fotos.'],
  ['backup.readFail', 'Could not read the backup.', 'No pude leer el respaldo.'],
  ['backup.badFile', 'This ZIP is not a MOEM Finance backup.', 'Este ZIP no es un respaldo de MOEM Finance.'],
  ['backup.badVersion', 'I do not recognize this backup version.', 'No reconozco esta versión del respaldo.'],
  ['backup.incomplete', 'The backup is incomplete.', 'El respaldo está incompleto.'],
  ['file.hint', 'Tap to save the file. On iPhone choose Save to Files.', 'Toca para guardar el archivo. En el iPhone elige Guardar en Archivos.'],
  ['file.done', 'Done', 'Listo'],
  ['file.saveCsv', 'Save CSV', 'Guardar CSV'],
  ['notify.quota', 'This phone is out of space. Export a backup and delete old photos.', 'Sin espacio en el teléfono. Exporta un respaldo y borra fotos viejas.'],
  ['notify.saveFail', 'Could not save.', 'No se pudo guardar.'],
  ['notify.editFail', 'Could not save the changes.', 'No se pudieron guardar los cambios.'],
  ['notify.deleteFail', 'Could not delete.', 'No se pudo eliminar.'],
  ['notify.photoFail', 'Could not save the photo.', 'No se pudo guardar la foto.'],
  ['notify.wipeFail', 'Could not delete.', 'No se pudo borrar.'],
  ['notify.wiped', 'Transactions deleted', 'Movimientos borrados'],
  ['csv.date', 'date', 'fecha'],
  ['csv.type', 'type', 'tipo'],
  ['csv.side', 'side', 'lado'],
  ['csv.amount', 'amount_usd', 'monto_usd'],
  ['csv.merchant', 'merchant', 'comercio'],
  ['csv.category', 'category', 'categoria'],
  ['csv.unit', 'unit', 'unidad'],
  ['csv.account', 'account', 'cuenta'],
  ['csv.notes', 'notes', 'notas'],
  ['csv.proofs', 'proofs', 'comprobantes'],
  ['account.cash', 'Cash', 'Efectivo'],
  ['cat.missing', 'No category', 'Sin categoría'],
  ['cat.comida', 'Food', 'Comida'],
  ['cat.supermercado', 'Groceries', 'Supermercado'],
  ['cat.vivienda', 'Rent/Housing', 'Renta/Vivienda'],
  ['cat.servicios', 'Utilities', 'Servicios'],
  ['cat.gasolina-personal', 'Personal gas', 'Gasolina personal'],
  ['cat.transporte', 'Transportation', 'Transporte'],
  ['cat.salud', 'Health', 'Salud'],
  ['cat.entretenimiento', 'Entertainment', 'Entretenimiento'],
  ['cat.ropa', 'Clothes', 'Ropa'],
  ['cat.suscripciones', 'Subscriptions', 'Suscripciones'],
  ['cat.deudas', 'Debts/Cards', 'Deudas/Tarjetas'],
  ['cat.otros-personal', 'Other', 'Otros'],
  ['cat.salario', 'Salary/Payroll', 'Salario/Payroll'],
  ['cat.transferencia', 'Transfer received', 'Transferencia recibida'],
  ['cat.reembolsos', 'Refund', 'Reembolso'],
  ['cat.otros-ingreso-personal', 'Other', 'Otros'],
  ['cat.materiales', 'Materials', 'Materiales'],
  ['cat.herramientas', 'Tools', 'Herramientas'],
  ['cat.gasolina', 'Gas/Mileage', 'Gasolina/Millaje'],
  ['cat.seguro', 'Insurance', 'Seguro'],
  ['cat.publicidad', 'Advertising/Marketing', 'Publicidad/Marketing'],
  ['cat.software', 'Software/Apps', 'Software/Apps'],
  ['cat.comisiones', 'Platform fees (Angi)', 'Comisiones de plataforma (Angi)'],
  ['cat.subcontratistas', 'Subcontractors', 'Subcontratistas'],
  ['cat.comida-trabajo', 'Business meals', 'Comidas de negocio'],
  ['cat.licencias', 'Licenses and permits', 'Licencias y permisos'],
  ['cat.otros-negocio', 'Other', 'Otros'],
  ['cat.pago-cliente', 'Client payment', 'Pago de cliente'],
  ['cat.pago-angi', 'Angi payment', 'Pago Angi'],
  ['cat.pago-tiktok', 'TikTok agency payment', 'Pago agencia TikTok'],
  ['cat.otros-ingreso-negocio', 'Other', 'Otros'],
  ['cat.creadores', 'Subcontractors', 'Subcontratistas'],
  ['cat.trabajos', 'Client payment', 'Pago de cliente'],
  ['cat.otros-ingresos', 'Other', 'Otros'],
  ['unit.handyman.name', 'Handyman (Moem Fix Pro / Angi)', 'Handyman (Moem Fix Pro / Angi)'],
  ['unit.handyman.short', 'Handyman', 'Handyman'],
  ['unit.tiktok.name', 'TikTok Agency', 'Agencia TikTok'],
  ['unit.tiktok.short', 'TikTok', 'TikTok'],
  ['unit.all', 'All', 'Todas'],
  ['demo.rent', 'Rent', 'Renta'],
  ['demo.tiktokClient', 'TikTok client', 'Cliente TikTok'],
  ['demo.creator', 'Creator', 'Creador'],
  ['demo.handymanClient', 'Handyman client', 'Cliente handyman'],
  ['demo.familyZelle', 'Zelle · family', 'Zelle · familia'],
  ['demo.payroll', 'Payroll', 'Nómina'],
  ['demo.jobLunch', 'Job-site lunch', 'Almuerzo en obra'],
  ['demo.cardPayment', 'Citi card payment', 'Pago tarjeta Citi'],
  ['demo.bathroomClient', 'Bathroom client', 'Cliente baño'],
  ['demo.hdRefund', 'Home Depot refund', 'Reembolso Home Depot'],
  ['demo.note.tape', 'Tape, silicone and screws', 'Cinta, silicón y tornillos'],
  ['demo.note.faucet', 'Kitchen faucet replacement', 'Cambio de grifo, cocina'],
  ['demo.note.fan', 'Install a ceiling fan', 'Instalar ventilador'],
  ['demo.note.grocery', 'Grocery run', 'Ida al supermercado'],
  ['demo.note.leads', "This week's leads", 'Leads de la semana'],
  ['demo.note.lumber', 'Lumber for the deck', 'Madera para deck'],
  ['demo.note.deck', 'Deck, payment 1', 'Deck, pago 1'],
  ['demo.note.reels', 'Pack of 3 reels', 'Paquete de 3 reels'],
  ['demo.note.campaign', 'November campaign', 'Campaña de noviembre'],
  ['demo.note.van', 'Work van', 'Van del negocio'],
  ['demo.note.locks', 'Lock replacement', 'Cambio de llaves'],
  ['demo.note.return', 'Returned a fitting', 'Devolución de un accesorio'],
] as const

export type MessageKey = (typeof rows)[number][0]

type Table = Record<MessageKey, string>

function build(index: 1 | 2): Table {
  const table = {} as Table
  for (const row of rows) table[row[0]] = row[index]
  return table
}

export const messages: Record<Lang, Table> = {
  en: build(1),
  es: build(2),
}

export const messageRows = rows

let active: Lang = 'es'

export function getActiveLocale(): Lang {
  return active
}

export function setActiveLocale(lang: Lang): void {
  active = lang
}

export function detectLanguage(languages: readonly string[] = typeof navigator === 'undefined' ? ['es'] : (navigator.languages?.length ? navigator.languages : [navigator.language || 'es'])): Lang {
  for (const tag of languages) {
    const base = tag.toLowerCase().split('-')[0]
    if (base === 'en') return 'en'
    if (base === 'es') return 'es'
  }
  return 'es'
}

export function t(key: MessageKey, vars?: Record<string, string | number>): string {
  let text: string = messages[active][key] ?? messages.es[key] ?? key
  if (!vars) return text
  for (const [name, value] of Object.entries(vars)) text = text.replaceAll(`{${name}}`, String(value))
  return text
}

export function hasMessage(key: string): key is MessageKey {
  return Object.prototype.hasOwnProperty.call(messages.en, key)
}

export function categoryLabel(id: string, stored?: string): string {
  const key = `cat.${id}`
  if (hasMessage(key)) return t(key)
  return stored || t('cat.missing')
}

const DEFAULT_UNIT_TEXT: Record<string, string[]> = {
  'handyman:name': ['Handyman (Moem Fix Pro / Angi)', 'Negocio: Handyman (Moem Fix Pro / Angi)'],
  'handyman:shortName': ['Handyman'],
  'tiktok:name': ['TikTok Agency', 'Agencia TikTok', 'Negocio: TikTok Agency'],
  'tiktok:shortName': ['TikTok'],
}

export function unitLabel(unit: Pick<Unit, 'id' | 'name' | 'shortName'> & { named?: 0 | 1 }, field: 'name' | 'shortName'): string {
  const stored = unit[field]
  if (unit.named === 1) return stored
  const key = `unit.${unit.id}.${field === 'name' ? 'name' : 'short'}`
  const defaults = DEFAULT_UNIT_TEXT[`${unit.id}:${field}`]
  if (hasMessage(key) && (unit.named === 0 || defaults?.includes(stored))) return t(key as MessageKey)
  return stored
}

export function sideLabel(side: Side): string {
  return side === 'negocio' ? t('side.business') : t('side.personal')
}

export function typeLabel(type: TxType | 'ambos' | 'todos'): string {
  if (type === 'gasto') return t('form.expense')
  if (type === 'ingreso') return t('form.income')
  if (type === 'ambos') return t('rules.either')
  return t('filters.all')
}

const PHRASES: Record<string, MessageKey> = {
  Renta: 'demo.rent',
  Rent: 'demo.rent',
  'Cliente TikTok': 'demo.tiktokClient',
  'TikTok client': 'demo.tiktokClient',
  Creador: 'demo.creator',
  Creator: 'demo.creator',
  'Cliente handyman': 'demo.handymanClient',
  'Handyman client': 'demo.handymanClient',
  'Zelle · familia': 'demo.familyZelle',
  'Zelle · family': 'demo.familyZelle',
  Nómina: 'demo.payroll',
  Payroll: 'demo.payroll',
  'Almuerzo en obra': 'demo.jobLunch',
  'Job-site lunch': 'demo.jobLunch',
  'Pago tarjeta Citi': 'demo.cardPayment',
  'Citi card payment': 'demo.cardPayment',
  'Cliente baño': 'demo.bathroomClient',
  'Bathroom client': 'demo.bathroomClient',
  'Reembolso Home Depot': 'demo.hdRefund',
  'Home Depot refund': 'demo.hdRefund',
  'Cinta, silicón y tornillos': 'demo.note.tape',
  'Tape, silicone and screws': 'demo.note.tape',
  'Cambio de grifo, cocina': 'demo.note.faucet',
  'Kitchen faucet replacement': 'demo.note.faucet',
  'Instalar ventilador': 'demo.note.fan',
  'Install a ceiling fan': 'demo.note.fan',
  'Ida al supermercado': 'demo.note.grocery',
  'Grocery run': 'demo.note.grocery',
  'Leads de la semana': 'demo.note.leads',
  "This week's leads": 'demo.note.leads',
  'Madera para deck': 'demo.note.lumber',
  'Lumber for the deck': 'demo.note.lumber',
  'Deck, pago 1': 'demo.note.deck',
  'Deck, payment 1': 'demo.note.deck',
  'Paquete de 3 reels': 'demo.note.reels',
  'Pack of 3 reels': 'demo.note.reels',
  'Campaña de noviembre': 'demo.note.campaign',
  'November campaign': 'demo.note.campaign',
  'Van del negocio': 'demo.note.van',
  'Work van': 'demo.note.van',
  'Cambio de llaves': 'demo.note.locks',
  'Lock replacement': 'demo.note.locks',
  'Devolución de un accesorio': 'demo.note.return',
  'Returned a fitting': 'demo.note.return',
}

export function phraseKey(text: string): MessageKey | null {
  return PHRASES[text] ?? null
}

export function displayText(text: string, key?: string | null, demo = false): string {
  if (key && hasMessage(key)) return t(key)
  if (demo) {
    const mapped = phraseKey(text)
    if (mapped) return t(mapped)
  }
  return text
}

export function accountLabel(name: string): string {
  if (name === 'Efectivo' || name === 'Cash') return t('account.cash')
  return name
}

export const LANG_STORAGE = 'moem-finance-lang'
