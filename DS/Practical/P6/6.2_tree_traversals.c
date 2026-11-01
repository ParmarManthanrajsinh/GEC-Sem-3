/*
 * Practical 6.2: Recursive Tree Traversals
 * Builds a binary search tree and traverses it recursively using
 * in-order, pre-order and post-order traversal methods.
 */

#include <stdio.h>
#include <stdlib.h>

struct node
{
	int data;
	struct node *left;
	struct node *right;
};

struct node *create_node(int data)
{
	struct node *new_node = (struct node *)malloc(sizeof(struct node));

	new_node->data = data;
	new_node->left = NULL;
	new_node->right = NULL;

	return new_node;
}

struct node *insert(struct node *root, int data)
{
	if (root == NULL)
	{
		return create_node(data);
	}

	if (data < root->data)
	{
		root->left = insert(root->left, data);
	}
	else
	{
		root->right = insert(root->right, data);
	}

	return root;
}

void preorder(struct node *root)
{
	if (root == NULL)
	{
		return;
	}

	printf("%d ", root->data);
	preorder(root->left);
	preorder(root->right);
}

void inorder(struct node *root)
{
	if (root == NULL)
	{
		return;
	}

	inorder(root->left);
	printf("%d ", root->data);
	inorder(root->right);
}

void postorder(struct node *root)
{
	if (root == NULL)
	{
		return;
	}

	postorder(root->left);
	postorder(root->right);
	printf("%d ", root->data);
}

int main()
{
	struct node *root = NULL;
	int n, value, i;

	printf("Enter number of nodes: ");
	scanf("%d", &n);

	for (i = 1; i <= n; i++)
	{
		printf("Enter value %d: ", i);
		scanf("%d", &value);
		root = insert(root, value);
	}

	printf("\nPre-order  : ");
	preorder(root);
	printf("\n");

	printf("In-order   : ");
	inorder(root);
	printf("\n");

	printf("Post-order : ");
	postorder(root);
	printf("\n");

	return 0;
}

/*
 * Output:
 * Enter number of nodes: 7
 * Enter value 1: 50
 * Enter value 2: 30
 * Enter value 3: 70
 * Enter value 4: 20
 * Enter value 5: 40
 * Enter value 6: 60
 * Enter value 7: 80
 *
 * Pre-order  : 50 30 20 40 70 60 80
 * In-order   : 20 30 40 50 60 70 80
 * Post-order : 20 40 30 60 80 70 50
 */
