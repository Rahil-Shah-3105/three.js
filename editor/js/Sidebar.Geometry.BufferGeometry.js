const logger = console;
import { UIRow, UIText, UISpan, UIBreak, UICheckbox } from './libs/ui.js';

function SidebarGeometryBufferGeometry( editor ) {
logger.debug(`>>> Entering SidebarGeometryBufferGeometry(editor=${editor})`);

	const strings = editor.strings;

	const signals = editor.signals;

	const container = new UIRow();

	logger.debug(`SidebarGeometryBufferGeometry(editor=${editor}): container → ${container}`);
	function update( object ) {
	logger.debug(`>>> Entering update(object=${object})`);

		if ( object === null ) return; // objectSelected.dispatch( null )
		if ( object === undefined ) return;

		const geometry = object.geometry;

		if ( geometry ) {

			container.clear();
			container.setDisplay( 'block' );

			// attributes

			const attributesRow = new UIRow();
			logger.debug(`update(object=${object}): attributesRow → ${attributesRow}`);

			const textAttributes = new UIText( strings.getKey( 'sidebar/geometry/buffer_geometry/attributes' ) ).setClass( 'Label' );
			logger.debug(`update(object=${object}): textAttributes → ${textAttributes}`);
			attributesRow.add( textAttributes );

			const containerAttributes = new UISpan().setDisplay( 'inline-block' ).setVerticalAlign( 'middle' ).setWidth( '160px' );
			logger.debug(`update(object=${object}): containerAttributes → ${containerAttributes}`);
			attributesRow.add( containerAttributes );

			const index = geometry.index;

			if ( index !== null ) {

				containerAttributes.add( new UIText( strings.getKey( 'sidebar/geometry/buffer_geometry/index' ) ).setWidth( '70px' ) );
				containerAttributes.add( new UIText( editor.utils.formatNumber( index.count ) ).setFontSize( '12px' ) );
				containerAttributes.add( new UIBreak() );

			}

			const attributes = geometry.attributes;

			for ( const name in attributes ) {

				const attribute = attributes[ name ];

				containerAttributes.add( new UIText( name ).setWidth( '70px' ) );

				let info = editor.utils.formatNumber( attribute.count ) + ' (' + attribute.itemSize + ')';
				logger.debug(`update(object=${object}): info → ${info}`);

				if ( attribute.isInterleavedBufferAttribute ) {

					info += ' (' + attribute.data.stride + ')';

				}

				containerAttributes.add( new UIText( info ).setFontSize( '12px' ) );
				containerAttributes.add( new UIBreak() );

			}

			container.add( attributesRow );

			// morph targets

			const morphAttributes = geometry.morphAttributes;
			const hasMorphTargets = Object.keys( morphAttributes ).length > 0;
			logger.debug(`update(object=${object}): hasMorphTargets → ${hasMorphTargets}`);

			if ( hasMorphTargets === true ) {

				// morph attributes

				const rowMorphAttributes = new UIRow();
				logger.debug(`update(object=${object}): rowMorphAttributes → ${rowMorphAttributes}`);

				const textMorphAttributes = new UIText( strings.getKey( 'sidebar/geometry/buffer_geometry/morphAttributes' ) ).setClass( 'Label' );
				logger.debug(`update(object=${object}): textMorphAttributes → ${textMorphAttributes}`);
				rowMorphAttributes.add( textMorphAttributes );

				const containerMorphAttributes = new UISpan().setDisplay( 'inline-block' ).setVerticalAlign( 'middle' ).setWidth( '160px' );
				logger.debug(`update(object=${object}): containerMorphAttributes → ${containerMorphAttributes}`);
				rowMorphAttributes.add( containerMorphAttributes );

				for ( const name in morphAttributes ) {

					const morphTargets = morphAttributes[ name ];

					containerMorphAttributes.add( new UIText( name ).setWidth( '70px' ) );
					containerMorphAttributes.add( new UIText( editor.utils.formatNumber( morphTargets.length ) ).setFontSize( '12px' ) );
					containerMorphAttributes.add( new UIBreak() );

				}

				container.add( rowMorphAttributes );

				// morph relative

				const rowMorphRelative = new UIRow();
				logger.debug(`update(object=${object}): rowMorphRelative → ${rowMorphRelative}`);

				const textMorphRelative = new UIText( strings.getKey( 'sidebar/geometry/buffer_geometry/morphRelative' ) ).setClass( 'Label' );
				logger.debug(`update(object=${object}): textMorphRelative → ${textMorphRelative}`);
				rowMorphRelative.add( textMorphRelative );

				const checkboxMorphRelative = new UICheckbox().setValue( geometry.morphTargetsRelative ).setDisabled( true );
				logger.debug(`update(object=${object}): checkboxMorphRelative → ${checkboxMorphRelative}`);
				rowMorphRelative.add( checkboxMorphRelative );

				container.add( rowMorphRelative );

			}

		} else {

			container.setDisplay( 'none' );

		}

	logger.debug(`<<< Exiting update(object=${object})`);
	}

	signals.objectSelected.add( update );
	signals.geometryChanged.add( update );

	logger.debug(`<<< Exiting SidebarGeometryBufferGeometry(editor=${editor})`);
	return container;

}

export { SidebarGeometryBufferGeometry };
