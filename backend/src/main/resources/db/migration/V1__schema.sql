CREATE TABLE region (
    id VARCHAR(40) PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    reference_market BOOLEAN NOT NULL
);

CREATE TABLE city (
    name VARCHAR(60) PRIMARY KEY,
    region_id VARCHAR(40) NOT NULL,
    position INT NOT NULL,
    CONSTRAINT fk_city_region FOREIGN KEY (region_id) REFERENCES region (id)
);

CREATE TABLE ingredient (
    id VARCHAR(40) PRIMARY KEY,
    name VARCHAR(80) NOT NULL,
    unit VARCHAR(20) NOT NULL,
    step DOUBLE NOT NULL,
    category VARCHAR(20) NOT NULL,
    pantry BOOLEAN NOT NULL,
    reference_price DOUBLE NOT NULL,
    price_source VARCHAR(20) NOT NULL,
    position INT NOT NULL
);

CREATE TABLE region_price (
    region_id VARCHAR(40) NOT NULL,
    ingredient_id VARCHAR(40) NOT NULL,
    price DOUBLE NOT NULL,
    PRIMARY KEY (region_id, ingredient_id),
    CONSTRAINT fk_price_region FOREIGN KEY (region_id) REFERENCES region (id),
    CONSTRAINT fk_price_ingredient FOREIGN KEY (ingredient_id) REFERENCES ingredient (id)
);

CREATE TABLE recipe (
    id VARCHAR(40) PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    breakfast BOOLEAN NOT NULL,
    lunch BOOLEAN NOT NULL,
    dinner BOOLEAN NOT NULL,
    quality INT NOT NULL,
    minutes INT NOT NULL,
    kind VARCHAR(20) NOT NULL,
    festive BOOLEAN NOT NULL,
    position INT NOT NULL
);

CREATE TABLE recipe_item (
    recipe_id VARCHAR(40) NOT NULL,
    position INT NOT NULL,
    ingredient_id VARCHAR(40) NOT NULL,
    quantity DOUBLE NOT NULL,
    PRIMARY KEY (recipe_id, position),
    CONSTRAINT fk_item_recipe FOREIGN KEY (recipe_id) REFERENCES recipe (id),
    CONSTRAINT fk_item_ingredient FOREIGN KEY (ingredient_id) REFERENCES ingredient (id)
);

CREATE TABLE recipe_step (
    recipe_id VARCHAR(40) NOT NULL,
    position INT NOT NULL,
    instruction VARCHAR(255) NOT NULL,
    PRIMARY KEY (recipe_id, position),
    CONSTRAINT fk_step_recipe FOREIGN KEY (recipe_id) REFERENCES recipe (id)
);
