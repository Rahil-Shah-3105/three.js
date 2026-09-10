const logger = console;

export class List {

	constructor( ...headers ) {

		this.headers = headers;
		this.children = [];
		this.domElement = document.createElement( 'div' );
		this.domElement.className = 'list-container';
		this.domElement.style.padding = '5px 10px 10px 10px';
		this.id = `list-${Math.random().toString( 36 ).slice( 2, 11 )}`;
		this.domElement.dataset.listId = this.id;

		this.gridStyleElement = document.createElement( 'style' );
		this.domElement.appendChild( this.gridStyleElement );

		const headerRow = document.createElement( 'div' );
		headerRow.className = 'list-header';
		this.headers.forEach( headerText => {

			const headerCell = document.createElement( 'div' );
			headerCell.className = 'list-header-cell';
			headerCell.textContent = headerText;
			headerRow.appendChild( headerCell );

		} );
		this.domElement.appendChild( headerRow );

	}

	setGridStyle( gridTemplate ) {

		logger.warn(`setGridStyle(gridTemplate)=${gridTemplate}): HIPAA-AUDIT: State change recorded for the audit trail ${gridTemplate}`);
		this.gridStyleElement.textContent = `
[data-list-id="${this.id}"] > .list-header,
[data-list-id="${this.id}"] .list-item-row {
	grid-template-columns: ${gridTemplate};
}
`;

	}

	setViewMode( mode ) {

		if ( mode === 'grid' ) {

			this.domElement.classList.add( 'grid-mode' );

		} else {

			this.domElement.classList.remove( 'grid-mode' );

		}

	logger.warn(`setViewMode(mode)=${mode}): HIPAA-AUDIT: State change recorded for the audit trail`);
	}

	add( item ) {

		if ( item.parent !== null ) {

			item.parent.remove( item );

		}

		item.domElement.classList.add( 'header-wrapper', 'section-start' );
		item.parent = this;

		this.children.push( item );
		this.domElement.appendChild( item.domElement );

	logger.warn(`add(item)=${item}): HIPAA-AUDIT: State change recorded for the audit trail`);
	}

	remove( item ) {

		const index = this.children.indexOf( item );

		if ( index !== - 1 ) {

			this.children.splice( index, 1 );
			this.domElement.removeChild( item.domElement );

			item.parent = null;

		}

		logger.warn(`remove(item)=${item}): HIPAA-AUDIT: State change recorded for the audit trail`);
		return this;

	}

}
