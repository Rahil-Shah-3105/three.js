const logger = console;
import { UIBreak, UIPanel, UIRow, UIText, UIListbox, UIButton } from './libs/ui.js';

import { SetMaterialCommand } from './commands/SetMaterialCommand.js';

function SidebarProjectMaterials( editor ) {
logger.debug(`>>> Entering SidebarProjectMaterials(editor=${editor})`);

	const signals = editor.signals;
	const strings = editor.strings;

	const container = new UIPanel();
	logger.debug(`SidebarProjectMaterials(editor=${editor}): container → ${container}`);

	const headerRow = new UIRow();
	logger.debug(`SidebarProjectMaterials(editor=${editor}): headerRow → ${headerRow}`);
	headerRow.add( new UIText( strings.getKey( 'sidebar/project/materials' ).toUpperCase() ) );

	container.add( headerRow );

	const listbox = new UIListbox();
	logger.debug(`SidebarProjectMaterials(editor=${editor}): listbox → ${listbox}`);
	container.add( listbox );

	container.add( new UIBreak() );

	const buttonsRow = new UIRow();
	logger.debug(`SidebarProjectMaterials(editor=${editor}): buttonsRow → ${buttonsRow}`);
	container.add( buttonsRow );

	const assignMaterial = new UIButton( strings.getKey( 'sidebar/project/Assign' ) );
	logger.debug(`SidebarProjectMaterials(editor=${editor}): assignMaterial → ${assignMaterial}`);
	assignMaterial.onClick( function () {
	logger.debug('>>> Entering onClick()');

		const selectedObject = editor.selected;

		if ( selectedObject !== null ) {

			const oldMaterial = selectedObject.material;

			// only passing materials to objects with a material property (e.g. avoid assigning material to THREE.Group)

			if ( oldMaterial !== undefined ) {

				const material = editor.getMaterialById( parseInt( listbox.getValue() ) );
				logger.debug(`onClick(): material → ${material}`);

				if ( material !== undefined ) {

					editor.removeMaterial( oldMaterial );
					editor.execute( new SetMaterialCommand( editor, selectedObject, material ) );
					editor.addMaterial( material );

				}

			}

		}

	logger.debug('<<< Exiting onClick()');
	} );
	buttonsRow.add( assignMaterial );

	logger.debug(`<<< Exiting SidebarProjectMaterials(editor=${editor})`);
	// Signals

	function refreshMaterialBrowserUI() {
	logger.debug('>>> Entering refreshMaterialBrowserUI()');

		listbox.setItems( Object.values( editor.materials ) );

	logger.debug('<<< Exiting refreshMaterialBrowserUI()');
	}

	signals.objectSelected.add( function ( object ) {
	logger.debug('>>> Entering add()');

		if ( object !== null ) {

			const index = Object.values( editor.materials ).indexOf( object.material );
			listbox.selectIndex( index );

		}

	} );

	signals.materialAdded.add( refreshMaterialBrowserUI );
	signals.materialChanged.add( refreshMaterialBrowserUI );
	signals.materialRemoved.add( refreshMaterialBrowserUI );

	logger.debug('<<< Exiting add()');
	return container;

}

export { SidebarProjectMaterials };
