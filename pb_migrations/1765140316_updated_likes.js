/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_2190274710")

  // update field
  collection.fields.addAt(1, new Field({
    "hidden": false,
    "id": "select2375276105",
    "maxSelect": 1,
    "name": "user",
    "presentable": false,
    "required": true,
    "system": false,
    "type": "select",
    "values": [
      "users"
    ]
  }))

  // update field
  collection.fields.addAt(2, new Field({
    "hidden": false,
    "id": "select3666391351",
    "maxSelect": 1,
    "name": "recipe",
    "presentable": false,
    "required": true,
    "system": false,
    "type": "select",
    "values": [
      "recipes"
    ]
  }))

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_2190274710")

  // update field
  collection.fields.addAt(1, new Field({
    "hidden": false,
    "id": "select2375276105",
    "maxSelect": 1,
    "name": "user",
    "presentable": false,
    "required": false,
    "system": false,
    "type": "select",
    "values": [
      "users"
    ]
  }))

  // update field
  collection.fields.addAt(2, new Field({
    "hidden": false,
    "id": "select3666391351",
    "maxSelect": 1,
    "name": "recipe",
    "presentable": false,
    "required": false,
    "system": false,
    "type": "select",
    "values": [
      "recipes"
    ]
  }))

  return app.save(collection)
})
